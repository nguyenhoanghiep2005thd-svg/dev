// Tự động đồng bộ từ SQL Server (phonestore_db) qua: python manage.py sync_sqlserver --export-frontend
// Gồm 15 hãng và 20 sản phẩm dùng làm fallback khi backend offline.

export const brands = [
  {
    "id": 1,
    "name": "Apple",
    "slug": "apple",
    "logo": null,
    "color": "#1d1d1f",
    "bg": "#f5f5f7"
  },
  {
    "id": 2,
    "name": "Samsung",
    "slug": "samsung",
    "logo": null,
    "color": "#1428a0",
    "bg": "#e8eaf6"
  },
  {
    "id": 3,
    "name": "Xiaomi",
    "slug": "xiaomi",
    "logo": null,
    "color": "#ff6900",
    "bg": "#fff3e0"
  },
  {
    "id": 4,
    "name": "OPPO",
    "slug": "oppo",
    "logo": null,
    "color": "#1a1a2e",
    "bg": "#e8f5e9"
  },
  {
    "id": 5,
    "name": "Vivo",
    "slug": "vivo",
    "logo": null,
    "color": "#415fff",
    "bg": "#e3f2fd"
  },
  {
    "id": 6,
    "name": "Realme",
    "slug": "realme",
    "logo": null,
    "color": "#b78103",
    "bg": "#fffde7"
  },
  {
    "id": 7,
    "name": "OnePlus",
    "slug": "oneplus",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 8,
    "name": "Motorola",
    "slug": "motorola",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 9,
    "name": "Honor",
    "slug": "honor",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 10,
    "name": "Tecno",
    "slug": "tecno",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 11,
    "name": "Infinix",
    "slug": "infinix",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 12,
    "name": "Google",
    "slug": "google",
    "logo": null,
    "color": "#4285f4",
    "bg": "#e8f0fe"
  },
  {
    "id": 13,
    "name": "Nokia",
    "slug": "nokia",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 14,
    "name": "Asus",
    "slug": "asus",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  },
  {
    "id": 15,
    "name": "Nothing",
    "slug": "nothing",
    "logo": null,
    "color": "#374151",
    "bg": "#f3f4f6"
  }
]

export const products = [
  {
    "id": 1,
    "name": "iPhone 15 Pro Max",
    "slug": "iphone-15-pro-max-e293b8f8",
    "brand_name": "Apple",
    "category_name": "Cao cấp",
    "price": 34990000,
    "sale_price": 31990000,
    "current_price": 31990000,
    "discount_percent": 8,
    "stock": 44,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80",
        "alt_text": "iPhone 15 Pro Max",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "8GB",
      "storage": [
        "256GB",
        "512GB",
        "1TB"
      ],
      "colors": [
        "Titan Tự Nhiên",
        "Titan Đen",
        "Titan Trắng",
        "Titan Xanh"
      ],
      "chip": "Apple A17 Pro (3nm)",
      "display": "6.7 inch Super Retina XDR OLED, 120Hz ProMotion",
      "camera": "Chính 48MP + Góc siêu rộng 12MP + Telephoto 5x 12MP",
      "battery": "4422 mAh, Sạc nhanh 20W, MagSafe 15W",
      "os": "iOS 17",
      "water_resistance": "IP68 (6m trong 30 phút)"
    },
    "description": "iPhone 15 Pro Max với thiết kế khung viền Titanium chuẩn hàng không vũ trụ siêu nhẹ và bền bỉ. Trang bị chip Apple A17 Pro mạnh mẽ vượt trội mang lại hiệu năng đỉnh cao cho mọi tác vụ và chơi game đồ họa ray tracing đỉnh cao.",
    "view_count": 95868,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 3,
    "name": "Samsung Galaxy S24 Ultra",
    "slug": "samsung-galaxy-s24-ultra-844634e1",
    "brand_name": "Samsung",
    "category_name": "Cao cấp",
    "price": 31990000,
    "sale_price": 27990000,
    "current_price": 27990000,
    "discount_percent": 12,
    "stock": 32,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80",
        "alt_text": "Samsung Galaxy S24 Ultra",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "12GB",
      "storage": [
        "256GB",
        "512GB",
        "1TB"
      ],
      "colors": [
        "Titan Đen",
        "Titan Xám",
        "Titan Tím",
        "Titan Vàng"
      ],
      "chip": "Snapdragon 8 Gen 3 for Galaxy (4nm)",
      "display": "6.8 inch Dynamic AMOLED 2X, QHD+, 120Hz",
      "camera": "200MP + 50MP (5x) + 10MP (3x) + 12MP (Ultrawide)",
      "battery": "5000 mAh, Sạc nhanh 45W",
      "os": "Android 14, One UI 6.1, Galaxy AI"
    },
    "description": "Samsung Galaxy S24 Ultra định nghĩa lại trải nghiệm di động với quyền năng Galaxy AI vượt trội, camera 200MP zoom đỉnh cao và bút S-Pen tích hợp tiện ích.",
    "view_count": 96949,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 5,
    "name": "Xiaomi 14",
    "slug": "xiaomi-14-f34d40ea",
    "brand_name": "Xiaomi",
    "category_name": "Cao cấp",
    "price": 19990000,
    "sale_price": 16990000,
    "current_price": 16990000,
    "discount_percent": 15,
    "stock": 50,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80",
        "alt_text": "Xiaomi 14",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "12GB",
      "storage": [
        "256GB",
        "512GB"
      ],
      "colors": [
        "Đen",
        "Trắng",
        "Xanh Ngọc"
      ],
      "chip": "Snapdragon 8 Gen 3 (4nm)",
      "display": "6.36 inch OLED, 1.5K, 120Hz",
      "camera": "Ống kính Leica Summilux 50MP + 50MP + 50MP",
      "battery": "4610 mAh, Sạc HyperCharge 90W",
      "os": "Xiaomi HyperOS (Android 14)"
    },
    "description": "Xiaomi 14 trang bị hệ thống camera chuyên nghiệp Leica, kích thước nhỏ gọn vừa tay và hiệu năng Snapdragon 8 Gen 3 mạnh mẽ.",
    "view_count": 96911,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 7,
    "name": "OPPO Reno 12",
    "slug": "oppo-reno-12-9b650919",
    "brand_name": "OPPO",
    "category_name": "Tầm trung",
    "price": 9990000,
    "sale_price": 8990000,
    "current_price": 8990000,
    "discount_percent": 10,
    "stock": 80,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
        "alt_text": "OPPO Reno 12",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "12GB",
      "storage": [
        "256GB",
        "512GB"
      ],
      "colors": [
        "Bạc Titan",
        "Nâu",
        "Hồng Ngọc"
      ],
      "chip": "MediaTek Dimensity 7300-Energy",
      "display": "6.7 inch AMOLED cong 3D, 120Hz",
      "camera": "50MP Sony LYT-600 + 8MP + 2MP",
      "battery": "5000 mAh, Sạc SuperVOOC 80W"
    },
    "description": "OPPO Reno 12 phong cách thiết kế thời thượng, tính năng AI chụp ảnh chân dung xóa phông tự nhiên và sạc siêu tốc SuperVOOC 80W.",
    "view_count": 114187,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 34,
    "name": "Vivo X100 Pro",
    "slug": "vivo-x100-pro",
    "brand_name": "Vivo",
    "category_name": "Cao cấp",
    "price": 22990000,
    "sale_price": 20990000,
    "current_price": 20990000,
    "discount_percent": 8,
    "stock": 26,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80",
        "alt_text": "Vivo X100 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "16GB",
      "storage": [
        "128GB",
        "256GB"
      ],
      "colors": [
        "Hồng",
        "Vàng",
        "Xanh Lá"
      ],
      "chip": "Exynos 2400",
      "display": "6.7 inch AMOLED, 120Hz",
      "camera": "108MP + 50MP + 2MP",
      "battery": "5500 mAh, Sạc nhanh 45W",
      "os": "Android 14"
    },
    "description": "Vivo X100 Pro chính hãng Vivo — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Exynos 2400, màn hình 6.7 inch AMOLED, 120Hz và camera 108MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 117711,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 38,
    "name": "Realme 12 Pro",
    "slug": "realme-12-pro",
    "brand_name": "Realme",
    "category_name": "Tầm trung",
    "price": 9490000,
    "sale_price": 8490000,
    "current_price": 8490000,
    "discount_percent": 10,
    "stock": 70,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80",
        "alt_text": "Realme 12 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "16GB",
      "storage": [
        "128GB"
      ],
      "colors": [
        "Titan Đen",
        "Titan Xám",
        "Titan Tím"
      ],
      "chip": "Exynos 2400",
      "display": "6.7 inch AMOLED, 120Hz",
      "camera": "50MP + 50MP + 2MP",
      "battery": "5500 mAh, Sạc nhanh 80W",
      "os": "Android 14"
    },
    "description": "Realme 12 Pro chính hãng Realme — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Exynos 2400, màn hình 6.7 inch AMOLED, 120Hz và camera 50MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 152515,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 61,
    "name": "Google Pixel 8 Pro",
    "slug": "google-pixel-8-pro",
    "brand_name": "Google",
    "category_name": "Cao cấp",
    "price": 24990000,
    "sale_price": 22990000,
    "current_price": 22990000,
    "discount_percent": 8,
    "stock": 25,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80",
        "alt_text": "Google Pixel 8 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "8GB",
      "storage": [
        "256GB",
        "512GB"
      ],
      "colors": [
        "Xanh Băng",
        "Tím",
        "Đen"
      ],
      "chip": "Exynos 2400",
      "display": "6.5 inch AMOLED, 120Hz",
      "camera": "64MP + 12MP + 2MP",
      "battery": "5000 mAh, Sạc nhanh 33W",
      "os": "Android 14"
    },
    "description": "Google Pixel 8 Pro chính hãng Google — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Exynos 2400, màn hình 6.5 inch AMOLED, 120Hz và camera 64MP + 12MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 65,
    "name": "Honor Magic 6 Pro",
    "slug": "honor-magic-6-pro",
    "brand_name": "Honor",
    "category_name": "Cao cấp",
    "price": 22990000,
    "sale_price": 20990000,
    "current_price": 20990000,
    "discount_percent": 8,
    "stock": 22,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
        "alt_text": "Honor Magic 6 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "8GB",
      "storage": [
        "128GB"
      ],
      "colors": [
        "Hồng",
        "Vàng",
        "Xanh Lá"
      ],
      "chip": "Exynos 2400",
      "display": "6.8 inch AMOLED, 120Hz",
      "camera": "108MP + 8MP + 2MP",
      "battery": "4500 mAh, Sạc nhanh 33W",
      "os": "Android 14"
    },
    "description": "Honor Magic 6 Pro chính hãng Honor — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Exynos 2400, màn hình 6.8 inch AMOLED, 120Hz và camera 108MP + 8MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 69,
    "name": "Motorola Edge 50 Pro",
    "slug": "motorola-edge-50-pro",
    "brand_name": "Motorola",
    "category_name": "Tầm trung",
    "price": 12990000,
    "sale_price": 11490000,
    "current_price": 11490000,
    "discount_percent": 11,
    "stock": 45,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&q=80",
        "alt_text": "Motorola Edge 50 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "16GB",
      "storage": [
        "256GB",
        "512GB",
        "1TB"
      ],
      "colors": [
        "Hồng",
        "Vàng",
        "Xanh Lá"
      ],
      "chip": "Apple A17 Pro",
      "display": "6.5 inch AMOLED, 120Hz",
      "camera": "64MP + 50MP + 2MP",
      "battery": "5000 mAh, Sạc nhanh 67W",
      "os": "iOS 17"
    },
    "description": "Motorola Edge 50 Pro chính hãng Motorola — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Apple A17 Pro, màn hình 6.5 inch AMOLED, 120Hz và camera 64MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 73,
    "name": "OnePlus 12",
    "slug": "oneplus-12",
    "brand_name": "OnePlus",
    "category_name": "Cao cấp",
    "price": 20990000,
    "sale_price": 18990000,
    "current_price": 18990000,
    "discount_percent": 9,
    "stock": 30,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80",
        "alt_text": "OnePlus 12",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "12GB",
      "storage": [
        "256GB",
        "512GB"
      ],
      "colors": [
        "Đen",
        "Trắng",
        "Xanh"
      ],
      "chip": "Apple A17 Pro",
      "display": "6.5 inch AMOLED, 120Hz",
      "camera": "200MP + 50MP + 2MP",
      "battery": "5000 mAh, Sạc nhanh 67W",
      "os": "Android 14"
    },
    "description": "OnePlus 12 chính hãng OnePlus — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Apple A17 Pro, màn hình 6.5 inch AMOLED, 120Hz và camera 200MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 77,
    "name": "Nothing Phone (2)",
    "slug": "nothing-phone-2",
    "brand_name": "Nothing",
    "category_name": "Cao cấp",
    "price": 15990000,
    "sale_price": 13990000,
    "current_price": 13990000,
    "discount_percent": 12,
    "stock": 35,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
        "alt_text": "Nothing Phone (2)",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "6GB",
      "storage": [
        "128GB"
      ],
      "colors": [
        "Titan Đen",
        "Titan Xám",
        "Titan Tím"
      ],
      "chip": "Apple A16 Bionic",
      "display": "6.8 inch AMOLED, 120Hz",
      "camera": "50MP + 8MP + 2MP",
      "battery": "5500 mAh, Sạc nhanh 45W",
      "os": "Android 14"
    },
    "description": "Nothing Phone (2) chính hãng Nothing — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Apple A16 Bionic, màn hình 6.8 inch AMOLED, 120Hz và camera 50MP + 8MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 81,
    "name": "Asus ROG Phone 8",
    "slug": "asus-rog-phone-8",
    "brand_name": "Asus",
    "category_name": "Cao cấp",
    "price": 27990000,
    "sale_price": 25990000,
    "current_price": 25990000,
    "discount_percent": 7,
    "stock": 18,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80",
        "alt_text": "Asus ROG Phone 8",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "16GB",
      "storage": [
        "256GB",
        "512GB",
        "1TB"
      ],
      "colors": [
        "Đen",
        "Trắng",
        "Xanh"
      ],
      "chip": "Exynos 2400",
      "display": "6.5 inch AMOLED, 120Hz",
      "camera": "108MP + 50MP + 2MP",
      "battery": "5000 mAh, Sạc nhanh 80W",
      "os": "iOS 17"
    },
    "description": "Asus ROG Phone 8 chính hãng Asus — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Exynos 2400, màn hình 6.5 inch AMOLED, 120Hz và camera 108MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": false,
    "is_hot": false
  },
  {
    "id": 84,
    "name": "Nokia X30",
    "slug": "nokia-x30",
    "brand_name": "Nokia",
    "category_name": "Tầm trung",
    "price": 7990000,
    "sale_price": 6990000,
    "current_price": 6990000,
    "discount_percent": 12,
    "stock": 60,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80",
        "alt_text": "Nokia X30",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "6GB",
      "storage": [
        "256GB",
        "512GB"
      ],
      "colors": [
        "Đen",
        "Trắng",
        "Xanh"
      ],
      "chip": "Exynos 2400",
      "display": "6.1 inch AMOLED, 120Hz",
      "camera": "108MP + 50MP + 2MP",
      "battery": "5500 mAh, Sạc nhanh 33W",
      "os": "Android 14"
    },
    "description": "Nokia X30 chính hãng Nokia — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Exynos 2400, màn hình 6.1 inch AMOLED, 120Hz và camera 108MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 87,
    "name": "Tecno Camon 20 Pro",
    "slug": "tecno-camon-20-pro",
    "brand_name": "Tecno",
    "category_name": "Tầm trung",
    "price": 5990000,
    "sale_price": 5290000,
    "current_price": 5290000,
    "discount_percent": 11,
    "stock": 110,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80",
        "alt_text": "Tecno Camon 20 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "12GB",
      "storage": [
        "128GB",
        "256GB"
      ],
      "colors": [
        "Titan Đen",
        "Titan Xám",
        "Titan Tím"
      ],
      "chip": "Apple A17 Pro",
      "display": "6.7 inch AMOLED, 120Hz",
      "camera": "108MP + 12MP + 2MP",
      "battery": "4500 mAh, Sạc nhanh 33W",
      "os": "iOS 17"
    },
    "description": "Tecno Camon 20 Pro chính hãng Tecno — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Apple A17 Pro, màn hình 6.7 inch AMOLED, 120Hz và camera 108MP + 12MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 90,
    "name": "Infinix Note 40 Pro",
    "slug": "infinix-note-40-pro",
    "brand_name": "Infinix",
    "category_name": "Tầm trung",
    "price": 6490000,
    "sale_price": 5790000,
    "current_price": 5790000,
    "discount_percent": 10,
    "stock": 100,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80",
        "alt_text": "Infinix Note 40 Pro",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "12GB",
      "storage": [
        "128GB",
        "256GB"
      ],
      "colors": [
        "Hồng",
        "Vàng",
        "Xanh Lá"
      ],
      "chip": "Dimensity 9200+",
      "display": "6.8 inch AMOLED, 120Hz",
      "camera": "64MP + 8MP + 2MP",
      "battery": "5000 mAh, Sạc nhanh 120W",
      "os": "iOS 17"
    },
    "description": "Infinix Note 40 Pro chính hãng Infinix — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Dimensity 9200+, màn hình 6.8 inch AMOLED, 120Hz và camera 64MP + 8MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 0,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 2,
    "name": "iPhone 15",
    "slug": "iphone-15-e40d7742",
    "brand_name": "Apple",
    "category_name": "Cao cấp",
    "price": 22990000,
    "sale_price": 19990000,
    "current_price": 19990000,
    "discount_percent": 13,
    "stock": 70,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1664478546384-d57ffe74a78c?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1664478546384-d57ffe74a78c?w=600&q=80",
        "alt_text": "iPhone 15",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "6GB",
      "storage": [
        "128GB",
        "256GB",
        "512GB"
      ],
      "colors": [
        "Đen",
        "Xanh Dương",
        "Xanh Lá",
        "Vàng",
        "Hồng"
      ],
      "chip": "Apple A16 Bionic (4nm)",
      "display": "6.1 inch Super Retina XDR OLED",
      "camera": "Chính 48MP + Góc rộng 12MP",
      "battery": "3349 mAh, Sạc Type-C",
      "os": "iOS 17"
    },
    "description": "iPhone 15 sở hữu tính năng Dynamic Island thông minh, camera 48MP nâng cấp chụp ảnh siêu nét và cổng kết nối USB-C tiện lợi.",
    "view_count": 96328,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": false,
    "is_hot": true
  },
  {
    "id": 4,
    "name": "Samsung Galaxy A55",
    "slug": "samsung-galaxy-a55-90bb6b60",
    "brand_name": "Samsung",
    "category_name": "Tầm trung",
    "price": 10990000,
    "sale_price": 9490000,
    "current_price": 9490000,
    "discount_percent": 13,
    "stock": 120,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80",
        "alt_text": "Samsung Galaxy A55",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "8GB",
      "storage": [
        "128GB",
        "256GB"
      ],
      "colors": [
        "Xanh Băng",
        "Xanh Navy",
        "Tím"
      ],
      "chip": "Exynos 1480 (4nm)",
      "display": "6.6 inch Super AMOLED, FHD+, 120Hz",
      "camera": "50MP + 12MP + 5MP",
      "battery": "5000 mAh, Sạc 25W"
    },
    "description": "Galaxy A55 với thiết kế viền kim loại sang trọng, màn hình Super AMOLED 120Hz rực rỡ và pin dung lượng lớn 5000mAh.",
    "view_count": 112980,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 6,
    "name": "Xiaomi Redmi Note 13",
    "slug": "xiaomi-redmi-note-13-9d0a6ab1",
    "brand_name": "Xiaomi",
    "category_name": "Tầm trung",
    "price": 5990000,
    "sale_price": 4990000,
    "current_price": 4990000,
    "discount_percent": 16,
    "stock": 150,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80",
        "alt_text": "Xiaomi Redmi Note 13",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "6GB",
      "storage": [
        "128GB"
      ],
      "colors": [
        "Đen Than",
        "Xanh Băng",
        "Vàng Cát"
      ],
      "chip": "Snapdragon 685 (6nm)",
      "display": "6.67 inch AMOLED, FHD+, 120Hz",
      "camera": "108MP + 8MP + 2MP",
      "battery": "5000 mAh, Sạc 33W"
    },
    "description": "Redmi Note 13 nổi bật trong phân khúc tầm trung với camera 108MP siêu nét, màn hình AMOLED 120Hz viền mỏng ấn tượng.",
    "view_count": 113793,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 8,
    "name": "Xiaomi Redmi 13C",
    "slug": "xiaomi-redmi-13c-b8d7603c",
    "brand_name": "Xiaomi",
    "category_name": "Giá rẻ",
    "price": 3490000,
    "sale_price": 2990000,
    "current_price": 2990000,
    "discount_percent": 14,
    "stock": 200,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80",
        "alt_text": "Xiaomi Redmi 13C",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "4GB",
      "storage": [
        "128GB"
      ],
      "colors": [
        "Đen",
        "Xanh Dương",
        "Xanh Lá"
      ],
      "chip": "MediaTek Helio G85",
      "display": "6.74 inch HD+, 90Hz",
      "camera": "50MP + 2MP",
      "battery": "5000 mAh, Sạc 18W"
    },
    "description": "Redmi 13C là sự lựa chọn lý tưởng giá rẻ với màn hình lớn 90Hz mượt mà, camera 50MP và pin bền bỉ cả ngày dài.",
    "view_count": 201446,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": false,
    "is_new": true,
    "is_hot": true
  },
  {
    "id": 9,
    "name": "iPhone 16 Pro Max",
    "slug": "iphone-16-pro-max",
    "brand_name": "Apple",
    "category_name": "Cao cấp",
    "price": 37990000,
    "sale_price": 35990000,
    "current_price": 35990000,
    "discount_percent": 5,
    "stock": 40,
    "in_stock": true,
    "primary_image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80",
    "images": [
      {
        "id": 1,
        "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80",
        "alt_text": "iPhone 16 Pro Max",
        "is_primary": true
      }
    ],
    "specs": {
      "ram": "16GB",
      "storage": [
        "256GB",
        "512GB"
      ],
      "colors": [
        "Xanh Băng",
        "Tím",
        "Đen"
      ],
      "chip": "Snapdragon 7 Gen 3",
      "display": "6.8 inch AMOLED, 120Hz",
      "camera": "108MP + 50MP + 2MP",
      "battery": "4500 mAh, Sạc nhanh 80W",
      "os": "iOS 17"
    },
    "description": "iPhone 16 Pro Max chính hãng Apple — thiết kế sang trọng, hiệu năng mạnh mẽ với chip Snapdragon 7 Gen 3, màn hình 6.8 inch AMOLED, 120Hz và camera 108MP + 50MP + 2MP. Bảo hành 12 tháng, trả góp 0%.",
    "view_count": 98010,
    "avg_rating": 5.0,
    "review_count": 2,
    "is_featured": true,
    "is_new": true,
    "is_hot": true
  }
]

export const featuredProducts = products.filter((p) => p.is_featured)
export const newProducts      = products.filter((p) => p.is_new)
export const hotProducts      = products.filter((p) => p.is_hot)
