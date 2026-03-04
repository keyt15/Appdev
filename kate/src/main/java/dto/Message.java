package dto;

public class Message {
    private String sender;
    private String type;     
    private String content;  

    public Message() {}

    public Message(String sender, String type, String content) {
        this.sender = sender;
        this.type = type;
        this.content = content;
    }
    public String getSender() {
        return sender;
    }
    public void setSender(String sender) {
        this.sender = sender;
    }
    public String getType() {
        return type;
    }
    public void setType(String type) {
        this.type = type;
    }
    public String getContent() {
        return content;
    }
    public void setContent(String content) {
        this.content = content;
    }
}