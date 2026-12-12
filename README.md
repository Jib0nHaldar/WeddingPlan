# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Service image uploads

Vendor service images upload to [ImgBB](https://api.imgbb.com/) and only the
returned public URL is stored in the service document. Set `IMGBB_API_KEY` in
`.env` before publishing services with images.
