package com.kate.kate.controller;

import dto.Message;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat")
    public void sendMessage(@Payload Message message) {
        messagingTemplate.convertAndSend("/topic/chat", message);
    }

    @MessageMapping("/join")
    public void join(@Payload Message message) {
        Message joinMsg = new Message(message.getSender(), "JOIN", message.getSender() + " joined the chat");
        messagingTemplate.convertAndSend("/topic/chat", joinMsg);
    }
}