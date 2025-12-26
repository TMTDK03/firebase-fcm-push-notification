package com.vn.bepushingnoti;

import lombok.Data;

@Data
public class NotificationRequest {
    private String tokens;
    private String title;
    private String body;
    private String imageUrl;
}
