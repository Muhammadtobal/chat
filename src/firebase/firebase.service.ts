import { Injectable, Logger } from '@nestjs/common';
import * as path from 'path';
import * as admin from "firebase-admin"

@Injectable()
export class FirebaseService {
    private logger = new Logger(FirebaseService.name)
    constructor() {
        const serviceAccountPath = path.resolve(__dirname, '../../cert/test-231c1-firebase-adminsdk-fbsvc-7a1e81c473.json');
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccountPath)
        })

    }


    async sendPushNotification(token: string, title: string, body: string, data?: any) {
        const message = {
            notification: {
                title,
                body,
            },
            data: data || {},
            token
        };

        try {
            const response = await admin.messaging().send(message);
            this.logger.log(`send message successfull multicast ${response}`)
        } catch (error) {
            this.logger.error(`has error `)
        }
    }


    async sendPushNotificationMulti(tokens: string[], title: string, body: string, data?: any) {
        const message = {
            notification: { title, body },
            data: data || {},
            tokens
        };

        try {
            const response = await admin.messaging().sendEachForMulticast(message);
            this.logger.log(`send message successfull ${response}`)
        } catch (error) {
            this.logger.error(`has error `)

        }
    }
}
