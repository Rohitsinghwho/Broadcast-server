#!/usr/bin/env node
import http from "http";
import { WebSocketServer,WebSocket } from "ws";



const PORT=8080;
const server=http.createServer();
const wss=new WebSocketServer({server});


// Broadcast to all clients except the sender
function broadcastToOthers(message:Buffer|string,excludeWs:WebSocket):void{
       wss.clients.forEach((client)=>{
            if(client!==excludeWs&& client.readyState===WebSocket.OPEN){
                client.send(message,(err)=>{
                    if(err)console.error("Error broadcasting message:",err);
                });
            }   
        });
}

wss.on("connection",(ws:WebSocket)=>{
    console.log("Client connected, Total clients: ",wss.clients.size);
   
    ws.on("message",(message:Buffer|string)=>{
        try {
            console.log("Received message:",message.toString());
            broadcastToOthers(message,ws);
        } catch (error) {
           ws.send(JSON.stringify({error:"Failed to broadcast message"}));
        }
     
    });

    ws.on("error",(error)=>{
        console.error("WebSocket error:",error.message);
    });

    ws.on("close",(code:number,reason:string)=>{
        console.log(`client disconnected: code=${code}, reason=${reason}`);
        console.log("Remaining clients: ",wss.clients.size);
    });
})


server.on("error",(error)=>{
    console.error("Server error:",error.message);
    process.exit(1);
});

server.listen(PORT,()=>{
    console.log(`WebSocket server is running on  ws://localhost:${PORT}`);
})

    // graceful shutdown

    process.on("SIGINT",()=>{
        console.log("Shutting down server...");
        wss.close(()=>{
            server.close(()=>{
                console.log("Server shutdown complete.");
                process.exit(0);
            })
        })
    });