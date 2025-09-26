import 'leaflet/dist/leaflet.css';
import './globals.css';

export const metadata = {
  title: 'Geo Processor UI',
  description: 'Frontend para calcular centroid y bounds de coordenadas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
