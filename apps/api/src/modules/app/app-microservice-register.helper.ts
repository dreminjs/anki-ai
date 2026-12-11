import { RmqOptions, Transport } from '@nestjs/microservices';

export function createRmqClientOptions(queue: string): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: {
      urls: [
        `amqp://guest:guest@localhost:${process.env.RABBIT_MQ_PORT ?? 5672}`,
      ],
      queue,
      queueOptions: {
        durable: true,
      },
    },
  };
}
