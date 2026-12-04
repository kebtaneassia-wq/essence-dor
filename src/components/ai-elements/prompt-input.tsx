// Public facade for the prompt-input module family. Consumers import only from here; the split
// files exist so provider/root/layout/controls can share contexts and helpers without cycles.
// Types are re-exported first because they carry no runtime cost in this client entry.
"use client";

export type {
  AttachmentsContext,
  PromptInputControllerProps,
  PromptInputMessage,
  PromptInputProps,
  ReferencedSourcesContext,
  TextInputContext,
} from "./prompt-input-types";

export {
  LocalReferencedSourcesContext,
  usePromptInputAttachments,
  usePromptInputController,
  usePromptInputReferencedSources,
  useProviderAttachments,
} from "./prompt-input-context";

export {
  PromptInputActionAddAttachments,
  PromptInputActionAddScreenshot,
} from "./prompt-input-attachment-actions";
export type {
  PromptInputActionAddAttachmentsProps,
  PromptInputActionAddScreenshotProps,
} from "./prompt-input-attachment-actions";

export { PromptInputProvider } from "./prompt-input-provider";
export type { PromptInputProviderProps } from "./prompt-input-provider";

export { PromptInput } from "./prompt-input-root";

export {
  PromptInputBody,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputTextarea,
  PromptInputTools,
} from "./prompt-input-layout";
export type {
  PromptInputBodyProps,
  PromptInputFooterProps,
  PromptInputHeaderProps,
  PromptInputTextareaProps,
  PromptInputToolsProps,
} from "./prompt-input-layout";

export {
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputButton,
  PromptInputSubmit,
} from "./prompt-input-controls";
export type {
  PromptInputActionMenuContentProps,
  PromptInputActionMenuItemProps,
  PromptInputActionMenuProps,
  PromptInputActionMenuTriggerProps,
  PromptInputButtonProps,
  PromptInputButtonTooltip,
  PromptInputSubmitProps,
} from "./prompt-input-controls";

export {
  PromptInputCommand,
  PromptInputCommandEmpty,
  PromptInputCommandGroup,
  PromptInputCommandInput,
  PromptInputCommandItem,
  PromptInputCommandList,
  PromptInputCommandSeparator,
  PromptInputHoverCard,
  PromptInputHoverCardContent,
  PromptInputHoverCardTrigger,
  PromptInputSelect,
  PromptInputSelectContent,
  PromptInputSelectItem,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputTab,
  PromptInputTabBody,
  PromptInputTabItem,
  PromptInputTabLabel,
  PromptInputTabsList,
} from "./prompt-input-primitives";
export type {
  PromptInputCommandEmptyProps,
  PromptInputCommandGroupProps,
  PromptInputCommandInputProps,
  PromptInputCommandItemProps,
  PromptInputCommandListProps,
  PromptInputCommandProps,
  PromptInputCommandSeparatorProps,
  PromptInputHoverCardContentProps,
  PromptInputHoverCardProps,
  PromptInputHoverCardTriggerProps,
  PromptInputSelectContentProps,
  PromptInputSelectItemProps,
  PromptInputSelectProps,
  PromptInputSelectTriggerProps,
  PromptInputSelectValueProps,
  PromptInputTabBodyProps,
  PromptInputTabItemProps,
  PromptInputTabLabelProps,
  PromptInputTabProps,
  PromptInputTabsListProps,
} from "./prompt-input-primitives";
