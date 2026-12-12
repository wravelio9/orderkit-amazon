# OrderKit – Dashboard Amazon 3NF

Dashboard web (React + Vite) untuk data penjualan Amazon yang sudah dinormalisasi ke **3NF**.
Tampilannya mengikuti referensi [CampusKit](https://ricohalim.github.io/campuskit-demo/):
sidebar putih, kartu bergaris tipis, heading Manrope, dan body DM Sans.

> Data berupa sampel 200 baris dari dataset Amazon sintetis. Dashboard ini hanya membaca data
> (read-only) dan tidak butuh database.

## Fitur

| Halaman | Isi |
|---|---|
| **Dashboard** | Filter tahun, 4 kartu ringkasan, grafik pendapatan per kuartal, pendapatan per kategori, status order, top 5 kota, top 5 produk, metode pembayaran, dan order terbaru |
| **Order** (`MsOrder`) | Tabel order lengkap dengan pencarian, filter status, sortir kolom, dan paginasi |
| **Customer** (`MsCustomer`) | Daftar customer beserta jumlah order dan total belanja |
| **Produk** (`MsProduct`) | Daftar produk beserta jumlah order, unit terjual, dan pendapatan |
| **Kota** (`MsCity`) | Daftar kota beserta state, jumlah order, dan pendapatan |
| **Skema 3NF** | ERD crow's foot, struktur tiap tabel, dan cek integritas foreign key |

## Cara kerja data

Keempat CSV 3NF ada di `public/data/`:

```
MsOrder.csv      200 baris  PK (CustomerID, ProductID, OrderDate)
MsCustomer.csv   200 baris  PK CustomerID
MsProduct.csv     48 baris  PK ProductID
MsCity.csv        20 baris  PK City
```

`src/lib/data.ts` memuat keempat file, lalu menggabungkannya di browser:

```
MsOrder ⋈ MsCustomer (CustomerID) ⋈ MsProduct (ProductID) ⋈ MsCity (City)
```

`TotalAmount` tidak disimpan di 3NF karena merupakan kolom turunan, jadi dihitung ulang:

```
TotalAmount = Quantity × UnitPrice × (1 − Discount) + Tax + ShippingCost
```

Untuk mengganti data, cukup timpa file CSV di `public/data/` dengan kolom yang sama.

## Menjalankan di komputer

Butuh **Node.js 20+**.

```bash
npm install
npm run dev      # buka alamat yang muncul, biasanya http://localhost:5173
```

Build untuk produksi:

```bash
npm run build    # hasil ada di folder dist/
npm run preview  # cek hasil build
```

> Jangan membuka `index.html` langsung dengan klik dua kali, karena CSV dimuat dengan `fetch`
> dan harus lewat server (`npm run dev` atau `npm run preview`).

## Deploy ke GitHub Pages

1. Push project ini ke repository GitHub (branch `main`).
2. Di repository, buka **Settings → Pages → Build and deployment**, lalu pilih **Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` akan build dan deploy otomatis setiap ada push ke `main`.
4. Situs tersedia di `https://USERNAME.github.io/NAMA-REPO/`.

`vite.config.ts` memakai `base: './'`, jadi tidak perlu mengubah path apa pun.

## Struktur folder

```
public/
  data/                 4 file CSV 3NF
  ERD_3NF_Amazon.png    gambar ERD
src/
  main.tsx              entry point
  App.tsx               layout, navigasi (hash), pemuatan data
  styles.css            semua gaya
  lib/csv.ts            parser CSV
  lib/data.ts           load + JOIN + helper format
  components/           Sidebar, ColumnChart, BarList, DataTable, StatusPill
  pages/                Dashboard, Orders, Masters (Customer/Produk/Kota), Schema
```

Grafik dibuat dengan SVG dan HTML biasa, jadi tidak ada library chart tambahan.
Dependensinya hanya `react`, `react-dom`, `vite`, dan `@vitejs/plugin-react`.
