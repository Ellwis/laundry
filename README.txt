# Laundry TypeScript build fix

Replace the files in this folder at the matching paths in the repository.

Also apply this small change in `src/components/orders/order-builder.tsx`:

```diff
-  const groupedServices = Object.keys(categoryMeta)
-    .map((key) => ({
+  const groupedServices = Object.entries(categoryMeta)
+    .map(([key, meta]) => ({
       key,
-      meta: categoryMeta[key],
+      meta,
       items: visibleServices.filter((service) => service.category === key),
     }))
```

Then run:

```bash
npm test
npm run typecheck
npm run build
```

The GitHub integration denied write access, so these changes have not been committed to the remote repository.
