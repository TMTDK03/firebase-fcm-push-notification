package com.vn.bepushingnoti;

import com.google.firebase.messaging.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class NotificationService {

    public String sendNotification(String token, String title, String body, String imageUrl)
            throws FirebaseMessagingException {

        Notification.Builder notificationBuilder = Notification.builder()
                .setTitle(title)
                .setBody(body);

        if (imageUrl != null && !imageUrl.isEmpty()) {
            notificationBuilder.setImage(imageUrl);
        }

        Message message = Message.builder()
                .setToken(token)
//                .setNotification(notificationBuilder.build())
                .putData("title", title)
                .putData("body", body)
                .setWebpushConfig(WebpushConfig.builder()
                        .putHeader("Urgency", "high")
                        .build())
                .build();

        String response = FirebaseMessaging.getInstance().send(message);
        System.out.println("Successfully sent message: " + response);
        return response;
    }

    public List<String> sendToMultipleDevices(List<String> tokens, String title,
                                               String body, String imageUrl) {

        Notification.Builder notificationBuilder = Notification.builder()
                .setTitle(title)
                .setBody(body);

        if (imageUrl != null && !imageUrl.isEmpty()) {
            notificationBuilder.setImage(imageUrl);
        }
        List<String> responses = new ArrayList<>();
        tokens.forEach(token -> {
            Message message = Message.builder()
                    .setToken(token)
                    .putData("title", title)
                    .putData("body", body)
                    .build();

            String response = null;
            try {
                response = FirebaseMessaging.getInstance().send(message);

                responses.add(response);
            } catch (FirebaseMessagingException e) {
                e.printStackTrace();
            }

            System.out.println("Successfully sent message: " + response);
        });

        return responses;
    }
}