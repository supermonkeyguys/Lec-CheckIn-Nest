import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common";

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse()
        const request = ctx.getRequest()
        const status = exception.getStatus()
        const message = exception.message ? exception.message : '服务器错误'


        response.status(status).json({
            errno: -1,
            message,
            timestamp: new Date().toString(),
            path: request.url
        })
    }
}