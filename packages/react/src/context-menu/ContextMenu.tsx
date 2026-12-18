import { ContextTrigger, menuParts } from "../menu/Menu"

/** A menu opened at the pointer by right-click, long press or Shift+F10 on an area: `Root`, `Trigger`, plus the `Menu` parts (`Content`, `Item`, `TriggerItem`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Group`, `GroupLabel`, `Separator`). */
export const ContextMenu = { ...menuParts, Trigger: ContextTrigger }
