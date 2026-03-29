import { Body, Controller, Post } from '@nestjs/common';
import { FirebaseService } from './firebase.service';
import { success } from 'zod';
@Controller('firebase')
export class FirebaseController {
    constructor(private readonly firebaseService: FirebaseService) {

    }
    @Post("sned")
    async sendNotification(@Body('token') token: string, @Body('title') title: string, @Body('body') body: string) {
        await this.firebaseService.sendPushNotification(token, title, body)
        return {
            success: true, message: "notification sent"
        }
    }
    @Post("sned notificatoin")
    async sendNotificationMulti(@Body('tokens') tokens: string[], @Body('title') title: string, @Body('body') body: string) {
        await this.firebaseService.sendPushNotificationMulti(tokens, title, body)
        return {
            success: true, message: "notification sent"
        }
    }
}
