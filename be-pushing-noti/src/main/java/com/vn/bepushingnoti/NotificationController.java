package com.vn.bepushingnoti;

import com.google.firebase.messaging.FirebaseMessagingException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @PostMapping("/send")
    public ResponseEntity<Map<String, String>> sendNotification(
            @RequestBody NotificationRequest request) {

        Map<String, String> response = new HashMap<>();

        try {
            String result = notificationService.sendNotification(
                    request.getTokens(),
                    request.getTitle(),
                    request.getBody(),
                    request.getImageUrl()
            );

            response.put("status", "success");
            response.put("message", "Notification sent successfully");
            response.put("messageId", result);
            return ResponseEntity.ok(response);

        } catch (FirebaseMessagingException e) {
            response.put("status", "error");
            response.put("message", "Error sending notification: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    @PostMapping("/send-multiple")
    public ResponseEntity<Map<String, Object>> sendToMultiple(
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();

        try {
            @SuppressWarnings("unchecked")
            List<String> tokens = (List<String>) request.get("tokens");
            String title = (String) request.get("title");
            String body = (String) request.get("body");
            String imageUrl = (String) request.get("imageUrl");

            var result = notificationService.sendToMultipleDevices(
                    tokens, title, body, imageUrl
            );

            response.put("status", "success");
            response.put("response", result);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "Notification Service");
        return ResponseEntity.ok(response);
    }
}
