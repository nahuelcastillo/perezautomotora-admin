import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "Automotora Admin",
	description: "App de administracion",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="es" suppressHydrationWarning>
			<head>
				<link rel="icon" href="/Iconoauto.png" type="image/png" />
			</head>
			<body className="antialiased flex flex-col min-h-screen">
				<main className="flex-1">
					{children}
				</main>
				<footer className="w-full bg-gray-900 text-gray-300 text-center py-4">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<p className="text-sm">
							© {new Date().getFullYear()} Pérez Automotora. Todos los derechos reservados.
						</p>
						<p className="text-xs text-gray-500 mt-1">
							Creado por <a href="https://nahuelcastillo.github.io/" target="_blank" rel="noopener noreferrer"><span className="text-blue-400 font-semibold">ncastillo</span></a>
						</p>
					</div>
				</footer>
			</body>
		</html>
	);
}
