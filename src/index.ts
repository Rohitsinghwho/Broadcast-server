#!/usr/bin/env node
import http from "http";
import { WebSocketServer } from "ws";



const server=http.createServer();
const wss=new WebSocketServer({server});

wss.on("connection",(ws)=>{
    console.log("a client connected");

    ws.on("message",(message:ArrayBuffer | Buffer<ArrayBufferLike> | Buffer<ArrayBufferLike>[])=>{
        console.log("received message:",message.toString());
    });

    ws.on("error",(error)=>{
        console.error("WebSocket error:",error);
    });

    ws.on("close",(code:number,reason:string)=>{
        console.log(`client disconnected: code=${code}, reason=${reason}`);
    });
})



server.listen(8080,()=>{
    console.log("server is running on port 8080");
})
