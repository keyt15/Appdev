package com.kate.kate.example;

import org.springframework.boot.CommandLineRunner;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import java.util.Scanner;
import dto.Message;

// @Component  <-- Commented this out so it doesn't block your web chat
public class SimulateWs implements CommandLineRunner {

    private final SimpMessagingTemplate messagingTemplate;

    public SimulateWs(SimpMessagingTemplate messagingTemplate){
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public void run(String... args) {
        /* Commenting out the blocking logic so the server can handle images
        Scanner sc = new Scanner(System.in);
        System.out.println("Websocket Simulator **********");
        System.out.println("Type message and press Enter:");

        while (sc.hasNextLine()) {
            String input = sc.nextLine().trim();
            if (input.isBlank()) continue;

            Message msg = new Message();
            msg.setSender("SERVER");
            msg.setType("TEXT");
            msg.setContent(input);

            messagingTemplate.convertAndSend("/topic/chat", msg);
            System.out.println("Server sent: " + input);
        }
        */
    }
}