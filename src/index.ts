#!/usr/bin/env node
import http from "http";
import { WebSocketServer,WebSocket } from "ws";
import { randomUUID } from "crypto";
import routeMessageToTarget from "./components/routeMessage";


const PORT=8080;
const server=http.createServer();
const wss=new WebSocketServer({server});

/**
 targetId:key:string,
 value:Their WebSocket connections
 */
const clients=new Map<string,WebSocket>();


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



// websocket connection
wss.on("connection",(ws:WebSocket)=>{
    const clientId=randomUUID();  //generating random uuid for each client
    clients.set(clientId,ws);  //storing in map

   console.log(`New client connected: ${clientId}`);
   console.log("Total clients: ",wss.clients.size);

   ws.send(JSON.stringify({message:"Welcome to the Broadcast Server!",clientId}));
   
    ws.on("message",(message:Buffer|string)=>{
        try {
            // console.log("Received message:",message.toString());
            // broadcastToOthers(message,ws);
            routeMessageToTarget(message,clientId,ws,clients);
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