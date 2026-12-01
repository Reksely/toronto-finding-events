This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Arc UI

Components come from [Arc](https://uiarc.dev) through the shadcn CLI. The registries are set in `components.json`, and the design tokens are imported in `src/app/layout.tsx`.

Free components need no setup:

```bash
npx shadcn@latest add @uiarc/button
```

Pro components need an Arc Pro seat. Create your own token at https://uiarc.dev/account#pro-access, copy `.env.example` to `.env.local`, and set `ARC_PRO_TOKEN`. Tokens are personal under the Arc Pro license, so don't commit or share them.

```bash
npx shadcn@latest add @uiarc-pro/dock
```

Installed components live in `src/components/arc/` and are committed, so they work for everyone without a token.
