import { Context } from "grammy/mod.ts";
import { HydrateFlavor } from "hydrate";
import { type ParseModeFlavor } from "parse-mode";
import { type Conversation, type ConversationFlavor } from "conversations";
export type MyContext = ParseModeFlavor<
  HydrateFlavor<
    Context & ConversationFlavor
  >
>;
export type MyConversation = Conversation<MyContext>;
