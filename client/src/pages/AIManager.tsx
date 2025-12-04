import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Send, 
  Bot, 
  User, 
  Plus,
  MessageSquare,
  Sparkles
} from "lucide-react";
import { Streamdown } from "streamdown";

interface Message {
  id: number;
  role: string;
  content: string;
  createdAt: Date;
}

export default function AIManager() {
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const { data: conversations, isLoading: conversationsLoading } = trpc.ai.conversations.useQuery();
  const { data: messages, isLoading: messagesLoading } = trpc.ai.messages.useQuery(
    { conversationId: activeConversationId! },
    { enabled: !!activeConversationId }
  );

  const createConversationMutation = trpc.ai.createConversation.useMutation({
    onSuccess: () => {
      utils.ai.conversations.invalidate();
    },
  });

  const chatMutation = trpc.ai.chat.useMutation({
    onSuccess: () => {
      utils.ai.messages.invalidate({ conversationId: activeConversationId! });
      setInputMessage("");
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleNewConversation = async () => {
    const result = await createConversationMutation.mutateAsync({ 
      title: `Chat ${new Date().toLocaleDateString()}` 
    });
    // The result contains the insertId, we need to fetch conversations again
    utils.ai.conversations.invalidate();
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !activeConversationId) return;
    
    chatMutation.mutate({
      conversationId: activeConversationId,
      message: inputMessage,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Conversations Sidebar */}
      <Card className="w-64 flex-shrink-0">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Conversations</CardTitle>
            <Button 
              size="icon" 
              variant="ghost"
              onClick={handleNewConversation}
              disabled={createConversationMutation.isPending}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-2">
          <ScrollArea className="h-[calc(100vh-14rem)]">
            {conversationsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : conversations?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No conversations yet</p>
                <p className="text-xs">Click + to start</p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations?.map((conv) => (
                  <Button
                    key={conv.id}
                    variant={activeConversationId === conv.id ? "secondary" : "ghost"}
                    className="w-full justify-start text-left h-auto py-3"
                    onClick={() => setActiveConversationId(conv.id)}
                  >
                    <MessageSquare className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate text-sm">
                      {conv.title || `Chat ${conv.id}`}
                    </span>
                  </Button>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/20 p-2">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>AI Manager</CardTitle>
              <p className="text-sm text-muted-foreground">
                Your strategic music industry advisor
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          {!activeConversationId ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Sparkles className="h-12 w-12 mx-auto mb-4 text-primary opacity-50" />
                <h3 className="text-lg font-semibold mb-2">Start a Conversation</h3>
                <p className="text-muted-foreground text-sm max-w-md">
                  Select an existing conversation or create a new one to get strategic advice 
                  about your music releases, marketing, and revenue optimization.
                </p>
                <Button 
                  className="mt-4"
                  onClick={handleNewConversation}
                  disabled={createConversationMutation.isPending}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Conversation
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Messages */}
              <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                {messagesLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-20 flex-1" />
                      </div>
                    ))}
                  </div>
                ) : messages?.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Start the conversation by sending a message</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages?.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${
                          msg.role === "user" ? "flex-row-reverse" : ""
                        }`}
                      >
                        <div
                          className={`rounded-full p-2 h-8 w-8 flex items-center justify-center ${
                            msg.role === "user"
                              ? "bg-secondary"
                              : "bg-primary/20"
                          }`}
                        >
                          {msg.role === "user" ? (
                            <User className="h-4 w-4" />
                          ) : (
                            <Bot className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div
                          className={`rounded-lg p-3 max-w-[80%] ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary"
                          }`}
                        >
                          {msg.role === "assistant" ? (
                            <Streamdown>{msg.content}</Streamdown>
                          ) : (
                            <p className="text-sm">{msg.content}</p>
                          )}
                        </div>
                      </div>
                    ))}
                    {chatMutation.isPending && (
                      <div className="flex gap-3">
                        <div className="rounded-full bg-primary/20 p-2 h-8 w-8 flex items-center justify-center">
                          <Bot className="h-4 w-4 text-primary animate-pulse" />
                        </div>
                        <div className="bg-secondary rounded-lg p-3">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ScrollArea>

              {/* Input */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    placeholder="Ask about releases, marketing, revenue..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyPress}
                    disabled={chatMutation.isPending}
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || chatMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
