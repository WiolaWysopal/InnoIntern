import { UpdateChatDto } from '../dto/update-chat.dto';
import type { TUpdateChatRecordInput } from '../types/chats.repository.types';

export function mapUpdateChatDtoToRecordInput(
  dto: UpdateChatDto,
  userId: string
): TUpdateChatRecordInput {
  return {
    ...(dto.name !== undefined ? { name: dto.name } : {}),
    ...(dto.description !== undefined ? { description: dto.description } : {}),
    ...(dto.type !== undefined ? { type: dto.type } : {}),
    updatedById: userId,
  };
}
