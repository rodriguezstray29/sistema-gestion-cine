import { Global, Module } from '@nestjs/common';
import { DatabaseContextService } from './context/database-context.service';

@Global()
@Module({
  providers: [DatabaseContextService],
  exports: [DatabaseContextService],
})
export class CommonModule {}
