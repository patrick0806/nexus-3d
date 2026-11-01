
import { Toaster } from "@/components/ui/toast"
import { AppQueryProvider } from "./query-provider"
import { ThemeProvider } from "./theme-provider"
import { CartProvider } from "./cart-provider"

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
    return (
        <ThemeProvider>
            <AppQueryProvider>
                <CartProvider>
                    {children}
                    <Toaster />
                </CartProvider>
            </AppQueryProvider>
        </ThemeProvider>
    )
}