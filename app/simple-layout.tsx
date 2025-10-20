import type { Metadata } from "next"
import { SimpleProviders } from "./simple-providers"
import "./globals.css"

export const metadata: Metadata = {
  title: "Textenger - Simple Chat",
  description: "Simple real-time messaging",
}

export default function SimpleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <SimpleProviders>
          {children}
        </SimpleProviders>
      </body>
    </html>
  )
}
