# Surgical Changes

Load this before editing existing code for a bug fix, review comment, or narrowly scoped enhancement.

## Default Move

- Change only the lines needed to fix the reported issue.
- Match local style, naming, and structure unless the task explicitly includes refactoring.
- Remove only the dead code or imports created by your own change.
- If unrelated debt appears nearby, mention it separately instead of bundling it into the patch.

## Red Flags

- Formatting drift unrelated to the fix.
- New validation, typing, logging, or helpers beyond the requested scope.
- Renames or reorganizations that make review harder without changing behavior.

## Example 1: Drive-by Refactoring

**User Request:** "Fix the bug where empty emails crash the invite validator"

**Before**

```diff
 export const validateInvite = (input: InviteInput) => {
-  if (!input.email) {
+  const email = input.email?.trim() ?? "";
+  const username = input.username?.trim() ?? "";
+
+  if (!email) {
     throw new Error("Email is required");
   }
-  if (!input.email.includes("@")) {
+  if (!email.includes("@") || email.endsWith("@example.com")) {
     throw new Error("Email is invalid");
   }
+
+  if (username.length < 3) {
+    throw new Error("Username is too short");
+  }

   return true;
 };
```

This expands scope by changing validation rules and touching unrelated fields while fixing an empty-string crash.

**After**

```diff
 export const validateInvite = (input: InviteInput) => {
-  if (!input.email) {
+  const email = input.email?.trim() ?? "";
+  if (!email) {
     throw new Error("Email is required");
   }
-  if (!input.email.includes("@")) {
+  if (!email.includes("@")) {
     throw new Error("Email is invalid");
   }

   return true;
 };
```

## Example 2: Style Drift in a Component

**User Request:** "Add a loading label to the save button"

**Before**

```diff
-export function SaveButton({ onSave, isSaving }: SaveButtonProps) {
+export function SaveButton({
+  analytics,
+  isSaving,
+  onSave,
+}: SaveButtonProps & { analytics?: { track: (event: string) => void } }) {
+  const label = useMemo(() => {
+    return isSaving ? "Saving profile..." : "Persist profile";
+  }, [isSaving]);
+
+  const handleClick = useCallback(async () => {
+    analytics?.track("save_clicked");
+    await onSave();
+  }, [analytics, onSave]);
   return (
-    <button type="button" onClick={onSave}>
-      Save
+    <button
+      className="rounded bg-black px-3 py-2 text-white"
+      disabled={isSaving}
+      type="button"
+      onClick={handleClick}
+    >
+      {label}
     </button>
   );
 }
```

This changes behavior, props, styling, and component structure when the task only asked for a label update.

**After**

```diff
 export function SaveButton({ onSave, isSaving }: SaveButtonProps) {
   return (
-    <button type="button" onClick={onSave}>
-      Save
+    <button disabled={isSaving} type="button" onClick={onSave}>
+      {isSaving ? "Saving..." : "Save"}
     </button>
   );
 }
```

## Self-check

- Can every changed line be traced directly to the request?
- Did I preserve surrounding patterns unless changing them was required?
- Would a reviewer be able to explain the entire diff as one focused change?