import { RmqOptions, Transport } from '@nestjs/microservices';

export function createRmqClientOptions(queue: string): RmqOptions {
  const rmqUrl =
    process.env.RABBITMQ_URL ??
    `amqp://guest:guest@localhost:${process.env.RABBIT_MQ_PORT ?? 5672}`;

  return {
    transport: Transport.RMQ,
    options: {
      urls: [rmqUrl],
      queue,
      queueOptions: {
        durable: true,
      },
    },
  };
}
