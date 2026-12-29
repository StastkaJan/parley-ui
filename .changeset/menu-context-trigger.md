---
"parley-ui": major
"@parley-ui/styles": major
---

**What:** `ContextMenu` is removed. Its trigger is now a `Menu` part, `Menu.ContextTrigger`; every other part was already `Menu`'s. The trigger class is `parley-menu-context-trigger` (was `parley-context-menu-trigger`) and its CSS moved into `menu.css`, so `parley-ui/css/context-menu.css` is gone. `ContextMenuRootProps` is gone; use `MenuRootProps`. Error messages of parts used outside a root now say "must be used inside Menu.Root".

**Why:** `ContextMenu` was `Menu` with another trigger. One component with two trigger kinds gives one documented way to build a menu, and one size budget.

**How to migrate:** replace `ContextMenu.Root` with `Menu.Root`, `ContextMenu.Trigger` with `Menu.ContextTrigger`, and every other `ContextMenu.X` with `Menu.X`. Rename `parley-context-menu-trigger` in your CSS to `parley-menu-context-trigger`, and drop any `parley-ui/css/context-menu.css` import (`menu.css` has the rule).
