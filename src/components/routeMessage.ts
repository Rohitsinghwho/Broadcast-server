import WebSocket from "ws";

export default function routeMessageToTarget(message:Buffer|string,clientId:string,ws:WebSocket,clients:Map<string,WebSocket>):void{
    const parsedMessage=JSON.parse(message.toString());         
    const targetClient=clients.get(parsedMessage.targetId);
    if (!targetClient) {
                ws.send(JSON.stringify({ error: 'Client not found' }));
                return;
            }

            if (targetClient.readyState !== WebSocket.OPEN) {
                 ws.send(JSON.stringify({ error: 'Client is not connected' }));
                 return;
        }

        // forward the message to the target client
        targetClient.send(JSON.stringify({
            from: clientId,
            text: parsedMessage.text
        }));

}