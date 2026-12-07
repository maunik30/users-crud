# Project 1: Users CRUD

Angular 19 or newer. List, search, add, edit, delete users with a reactive form.
API: JSONPlaceholder `/users` (it accepts POST, PUT and DELETE but does not save them, so the screen updates after success).

## Run (clone and go)

Needs Node.js 20 or 22 (18.19.1 or newer also works).

```bash
npm install
npm start        # open http://localhost:4200
```

This folder is a complete Angular project (users-crud). `node_modules` is not included, `npm install` creates it.
Upload the extracted folder to GitHub as it is. `.gitignore` already skips `node_modules`, `dist` and `.angular`.
If `npm install` ever fails, make a fresh project with `ng new users-crud --style=css --ssr=false --routing=false`, then copy this `src` folder over the generated one (keep the generated `index.html`).

## Files
- `users.service.ts`: only API calls (get, post, put, delete)
- `users.component.ts` and `.html`: state, form, validation, add, edit, delete
- `user.model.ts`: types

## Hindi me samjho
- `signal` / `computed`: value jo badle to screen badle. `filtered` computed hai: search ya users badlte hi dobara banta hai.
- `NonNullableFormBuilder`: reactive form. `reset()` par null nahi, khali string aati hai.
- `Validators.required / minLength / email / pattern`: rules. Rule fail = `form.invalid`.
- `formControlName`: input ko form field se jodta hai. `(ngSubmit)` submit event.
- `markAllAsTouched()`: save par saare errors ek saath. `getRawValue()`: form ki poori value.
- `patchValue`: edit dabane par form me purani value bharta hai. `editingId` null = add, number = edit.
- List badalte waqt nayi array: add `[...l, u]`, update `map`, delete `filter`.
- `@for (u of filtered(); track u.id)`, `@empty`, `@if / @else`.
- Variation: naya field chahiye to model, form group, html input aur `errorOf` me jodo.

## Practice
Ek baar dekh ke samjho, phir band karke zero se likho. Next: delete par confirm modal, email unique check, sort by name.
