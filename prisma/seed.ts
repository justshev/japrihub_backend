/// <reference types="node" />
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Create Users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: "budi.mushroom@example.com" },
      update: {},
      create: {
        supabaseId: "seed-supabase-id-1",
        fullName: "Budi Santoso",
        email: "budi.mushroom@example.com",
        phone: "081234567890",
        avatar: null,
        isFarmer: true,
      },
    }),
    prisma.user.upsert({
      where: { email: "siti.jamur@example.com" },
      update: {},
      create: {
        supabaseId: "seed-supabase-id-2",
        fullName: "Siti Rahayu",
        email: "siti.jamur@example.com",
        phone: "081234567891",
        avatar: null,
        isFarmer: true,
      },
    }),
    prisma.user.upsert({
      where: { email: "agus.petani@example.com" },
      update: {},
      create: {
        supabaseId: "seed-supabase-id-3",
        fullName: "Agus Wijaya",
        email: "agus.petani@example.com",
        phone: "081234567892",
        avatar: null,
        isFarmer: true,
      },
    }),
    prisma.user.upsert({
      where: { email: "dewi.pembeli@example.com" },
      update: {},
      create: {
        supabaseId: "seed-supabase-id-4",
        fullName: "Dewi Lestari",
        email: "dewi.pembeli@example.com",
        phone: "081234567893",
        avatar: null,
        isFarmer: false,
      },
    }),
    prisma.user.upsert({
      where: { email: "rizky.buyer@example.com" },
      update: {},
      create: {
        supabaseId: "seed-supabase-id-5",
        fullName: "Rizky Pratama",
        email: "rizky.buyer@example.com",
        phone: "081234567894",
        avatar: null,
        isFarmer: false,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create Farmers
  const farmers = await Promise.all([
    prisma.farmer.upsert({
      where: { userId: users[0].id },
      update: {},
      create: {
        userId: users[0].id,
        fullName: "Budi Santoso",
        email: "budi.mushroom@example.com",
        phone: "081234567890",
        whatsapp: "081234567890",
        address: "Jl. Jamur Indah No. 1",
        city: "Bandung",
        region: "Jawa Barat",
        specialty: "Jamur Tiram",
        experience: 8,
        bio: "Petani jamur tiram berpengalaman 8 tahun",
        fullBio:
          "Budi telah menggeluti budidaya jamur tiram sejak 2016. Fokus pada kualitas dan keberlanjutan.",
        farmSize: "500 m²",
        totalHarvest: "2 ton/bulan",
        isMentor: true,
        isPartner: true,
        isConsultant: false,
        isVerified: true,
        rating: 4.8,
        reviewCount: 24,
        studentCount: 15,
        successStories: 8,
        instagram: "@budi_mushroom",
        youtube: "BudiMushroomFarm",
        skills: {
          create: [
            { name: "Budidaya Jamur Tiram" },
            { name: "Pembuatan Baglog" },
            { name: "Pengendalian Hama" },
          ],
        },
        certifications: {
          create: [
            {
              name: "Sertifikat Organik Nasional",
              issuer: "Kementerian Pertanian",
              year: 2022,
            },
            {
              name: "Good Agricultural Practices",
              issuer: "BPOM",
              year: 2023,
            },
          ],
        },
        gallery: {
          create: [
            {
              url: "https://placehold.co/600x400?text=Farm+1",
              caption: "Kumbung Jamur Utama",
              order: 0,
            },
            {
              url: "https://placehold.co/600x400?text=Farm+2",
              caption: "Proses Panen",
              order: 1,
            },
          ],
        },
        services: {
          create: [
            {
              name: "Pelatihan Budidaya Jamur Tiram",
              description:
                "Pelatihan lengkap dari persiapan media hingga panen",
              price: 500000,
              duration: "3 hari",
              isActive: true,
            },
            {
              name: "Konsultasi Online",
              description: "Konsultasi via WhatsApp/Video Call",
              price: 100000,
              duration: "1 jam",
              isActive: true,
            },
          ],
        },
      },
    }),
    prisma.farmer.upsert({
      where: { userId: users[1].id },
      update: {},
      create: {
        userId: users[1].id,
        fullName: "Siti Rahayu",
        email: "siti.jamur@example.com",
        phone: "081234567891",
        whatsapp: "081234567891",
        address: "Jl. Pertanian No. 5",
        city: "Malang",
        region: "Jawa Timur",
        specialty: "Jamur Shiitake",
        experience: 5,
        bio: "Spesialis jamur shiitake premium kualitas ekspor",
        fullBio:
          "Siti adalah pelopor budidaya jamur shiitake di Malang, terkenal dengan kualitas premium untuk pasar ekspor.",
        farmSize: "300 m²",
        totalHarvest: "800 kg/bulan",
        isMentor: true,
        isPartner: false,
        isConsultant: true,
        isVerified: true,
        rating: 4.6,
        reviewCount: 18,
        studentCount: 10,
        successStories: 5,
        skills: {
          create: [
            { name: "Budidaya Jamur Shiitake" },
            { name: "Pengolahan Pasca Panen" },
          ],
        },
      },
    }),
    prisma.farmer.upsert({
      where: { userId: users[2].id },
      update: {},
      create: {
        userId: users[2].id,
        fullName: "Agus Wijaya",
        email: "agus.petani@example.com",
        phone: "081234567892",
        whatsapp: "081234567892",
        address: "Jl. Kebun Jamur No. 10",
        city: "Semarang",
        region: "Jawa Tengah",
        specialty: "Jamur Merang",
        experience: 12,
        bio: "Petani jamur merang senior dengan pengalaman 12 tahun",
        fullBio:
          "Agus adalah salah satu petani jamur merang terbesar di Jawa Tengah dengan pengalaman lebih dari satu dekade.",
        farmSize: "1000 m²",
        totalHarvest: "5 ton/bulan",
        isMentor: true,
        isPartner: true,
        isConsultant: true,
        isVerified: true,
        rating: 4.9,
        reviewCount: 42,
        studentCount: 30,
        successStories: 15,
        skills: {
          create: [
            { name: "Budidaya Jamur Merang" },
            { name: "Manajemen Kumbung" },
            { name: "Pemasaran Hasil Tani" },
          ],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${farmers.length} farmers`);

  // Create Forum Posts
  const posts = await Promise.all([
    prisma.forumPost.create({
      data: {
        authorId: users[0].id,
        title: "Tips Sukses Budidaya Jamur Tiram untuk Pemula",
        content:
          "Halo teman-teman petani! Saya ingin berbagi tips budidaya jamur tiram yang sudah saya praktikkan selama 8 tahun...\n\n## 1. Pemilihan Lokasi\nPilih lokasi yang teduh dengan sirkulasi udara baik.\n\n## 2. Persiapan Baglog\nGunakan serbuk gergaji kayu keras dengan campuran dedak 10-15%.\n\n## 3. Sterilisasi\nPastikan sterilisasi baglog dilakukan dengan benar pada suhu 100°C selama 8 jam.\n\n## 4. Inokulasi\nLakukan inokulasi di ruang yang bersih dan steril.\n\n## 5. Perawatan\nJaga kelembaban 80-90% dan suhu 20-30°C.",
        excerpt:
          "Tips budidaya jamur tiram yang sudah dipraktikkan selama 8 tahun, dari pemilihan lokasi hingga perawatan...",
        category: "budidaya",
        isHot: true,
        likeCount: 45,
        viewCount: 320,
        replyCount: 12,
        tags: {
          create: [
            { name: "jamur-tiram" },
            { name: "pemula" },
            { name: "tips" },
          ],
        },
      },
    }),
    prisma.forumPost.create({
      data: {
        authorId: users[1].id,
        title: "Cara Mengatasi Hama Pada Jamur Shiitake",
        content:
          "Hama adalah salah satu masalah terbesar dalam budidaya jamur. Berikut beberapa cara mengatasinya...\n\n## Lalat Jamur\nGunakan perangkap lalat kuning dan jaga kebersihan kumbung.\n\n## Tungau\nSemprot dengan neem oil secara berkala.\n\n## Jamur Kompetitor\nPastikan sterilisasi media tanam sempurna.",
        excerpt:
          "Cara mengatasi berbagai hama pada budidaya jamur shiitake termasuk lalat jamur, tungau, dan jamur kompetitor...",
        category: "hama-penyakit",
        isHot: false,
        likeCount: 28,
        viewCount: 156,
        replyCount: 8,
        tags: {
          create: [
            { name: "hama" },
            { name: "shiitake" },
            { name: "pengendalian" },
          ],
        },
      },
    }),
    prisma.forumPost.create({
      data: {
        authorId: users[2].id,
        title: "Peluang Bisnis Jamur Merang di Era Digital",
        content:
          "Di era digital, pemasaran jamur merang bisa dilakukan secara online. Berikut strateginya...\n\n## 1. Marketplace Online\nManfaatkan platform seperti JapriHub untuk menjangkau pembeli.\n\n## 2. Media Sosial\nBuat konten menarik tentang proses budidaya.\n\n## 3. Kemitraan\nJalin kerjasama dengan restoran dan hotel.",
        excerpt:
          "Strategi pemasaran jamur merang di era digital melalui marketplace, media sosial, dan kemitraan bisnis...",
        category: "bisnis",
        likeCount: 35,
        viewCount: 210,
        replyCount: 15,
        tags: {
          create: [
            { name: "bisnis" },
            { name: "jamur-merang" },
            { name: "pemasaran" },
          ],
        },
      },
    }),
    prisma.forumPost.create({
      data: {
        authorId: users[3].id,
        title: "Resep Olahan Jamur Tiram yang Lezat",
        content:
          "Jamur tiram bukan hanya bergizi tapi juga bisa diolah menjadi berbagai hidangan lezat!\n\n## Jamur Tiram Crispy\nBaluri dengan tepung bumbu dan goreng hingga renyah.\n\n## Tumis Jamur Tiram\nTumis dengan bawang, cabai, dan kecap.\n\n## Sate Jamur\nTusuk dan bakar dengan bumbu kacang.",
        excerpt:
          "Kumpulan resep olahan jamur tiram yang lezat dan mudah dibuat di rumah...",
        category: "diskusi",
        likeCount: 52,
        viewCount: 450,
        replyCount: 20,
        tags: {
          create: [{ name: "resep" }, { name: "olahan" }, { name: "kuliner" }],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${posts.length} forum posts`);

  // Create Comments
  const comments = await Promise.all([
    prisma.forumComment.create({
      data: {
        postId: posts[0].id,
        authorId: users[3].id,
        content:
          "Terima kasih pak Budi atas tipsnya! Sangat membantu untuk pemula seperti saya. Mau tanya, berapa suhu ideal untuk inkubasi?",
        likeCount: 5,
      },
    }),
    prisma.forumComment.create({
      data: {
        postId: posts[0].id,
        authorId: users[1].id,
        content:
          "Setuju dengan tips sterilisasi! Ini yang paling krusial. Saya dulu juga gagal berkali-kali karena sterilisasi kurang sempurna.",
        likeCount: 8,
        isBestAnswer: true,
      },
    }),
    prisma.forumComment.create({
      data: {
        postId: posts[1].id,
        authorId: users[0].id,
        content:
          "Untuk lalat jamur, bisa juga pakai lampu UV trap. Efektif banget!",
        likeCount: 3,
      },
    }),
  ]);

  console.log(`✅ Created ${comments.length} comments`);

  // Create Products
  const products = await Promise.all([
    prisma.product.create({
      data: {
        sellerId: users[0].id,
        farmerId: farmers[0].id,
        name: "Jamur Tiram Segar Premium",
        description:
          "Jamur tiram segar berkualitas premium, dipanen langsung dari kumbung kami. Cocok untuk masakan sehari-hari maupun restoran.",
        category: "jamur-segar",
        condition: "fresh",
        price: 25000,
        originalPrice: 30000,
        unit: "kg",
        stock: 100,
        minOrder: 1,
        weight: 1000,
        location: "Bandung, Jawa Barat",
        whatsapp: "081234567890",
        badge: "Terlaris",
        rating: 4.8,
        reviewCount: 15,
        soldCount: 250,
        images: {
          create: [
            {
              url: "https://placehold.co/600x600?text=Jamur+Tiram+1",
              isMain: true,
              order: 0,
            },
            {
              url: "https://placehold.co/600x600?text=Jamur+Tiram+2",
              order: 1,
            },
          ],
        },
        specifications: {
          create: [
            { label: "Berat Bersih", value: "1 kg" },
            { label: "Umur Panen", value: "3-4 hari" },
            { label: "Kemasan", value: "Plastik PP food grade" },
            { label: "Penyimpanan", value: "Simpan di kulkas 2-5°C" },
          ],
        },
      },
    }),
    prisma.product.create({
      data: {
        sellerId: users[1].id,
        farmerId: farmers[1].id,
        name: "Jamur Shiitake Kering Premium",
        description:
          "Jamur shiitake kering kualitas ekspor. Dikeringkan dengan teknologi modern untuk mempertahankan nutrisi dan rasa.",
        category: "jamur-olahan",
        condition: "processed",
        price: 85000,
        originalPrice: 100000,
        unit: "250g",
        stock: 50,
        minOrder: 1,
        weight: 250,
        location: "Malang, Jawa Timur",
        whatsapp: "081234567891",
        badge: "Premium",
        rating: 4.9,
        reviewCount: 22,
        soldCount: 180,
        images: {
          create: [
            {
              url: "https://placehold.co/600x600?text=Shiitake+Kering",
              isMain: true,
              order: 0,
            },
          ],
        },
        specifications: {
          create: [
            { label: "Berat Bersih", value: "250 gram" },
            { label: "Proses", value: "Dikeringkan pada suhu 60°C" },
            { label: "Shelf Life", value: "12 bulan" },
            { label: "Kemasan", value: "Aluminium foil vacuum sealed" },
          ],
        },
      },
    }),
    prisma.product.create({
      data: {
        sellerId: users[2].id,
        farmerId: farmers[2].id,
        name: "Bibit Jamur Merang F1",
        description:
          "Bibit jamur merang generasi pertama (F1) dengan tingkat pertumbuhan tinggi. Sudah teruji di berbagai kondisi cuaca.",
        category: "bibit",
        condition: "fresh",
        price: 15000,
        unit: "botol",
        stock: 200,
        minOrder: 5,
        weight: 500,
        location: "Semarang, Jawa Tengah",
        whatsapp: "081234567892",
        rating: 4.7,
        reviewCount: 35,
        soldCount: 500,
        images: {
          create: [
            {
              url: "https://placehold.co/600x600?text=Bibit+Merang",
              isMain: true,
              order: 0,
            },
          ],
        },
        specifications: {
          create: [
            { label: "Generasi", value: "F1" },
            { label: "Volume", value: "500 ml" },
            { label: "Masa Inkubasi", value: "14-21 hari" },
          ],
        },
      },
    }),
    prisma.product.create({
      data: {
        sellerId: users[0].id,
        farmerId: farmers[0].id,
        name: "Baglog Jamur Tiram Siap Tanam",
        description:
          "Baglog jamur tiram yang sudah diinokulasi dan siap untuk ditanam. Cocok untuk pemula yang ingin langsung mulai budidaya.",
        category: "peralatan",
        condition: "fresh",
        price: 8000,
        unit: "baglog",
        stock: 500,
        minOrder: 10,
        weight: 1500,
        location: "Bandung, Jawa Barat",
        whatsapp: "081234567890",
        badge: "Best Seller",
        rating: 4.6,
        reviewCount: 48,
        soldCount: 1200,
        images: {
          create: [
            {
              url: "https://placehold.co/600x600?text=Baglog+Tiram",
              isMain: true,
              order: 0,
            },
          ],
        },
        specifications: {
          create: [
            { label: "Berat", value: "±1.5 kg" },
            { label: "Media", value: "Serbuk gergaji + dedak" },
            { label: "Estimasi Panen", value: "30-45 hari" },
            { label: "Hasil Panen", value: "±400 gram / baglog" },
          ],
        },
      },
    }),
    prisma.product.create({
      data: {
        sellerId: users[1].id,
        farmerId: farmers[1].id,
        name: "Keripik Jamur Shiitake Rasa Original",
        description:
          "Keripik jamur shiitake dengan rasa original yang gurih dan renyah. Snack sehat tanpa pengawet.",
        category: "jamur-olahan",
        condition: "processed",
        price: 35000,
        originalPrice: 40000,
        unit: "pack",
        stock: 80,
        minOrder: 1,
        weight: 100,
        location: "Malang, Jawa Timur",
        whatsapp: "081234567891",
        rating: 4.5,
        reviewCount: 12,
        soldCount: 95,
        images: {
          create: [
            {
              url: "https://placehold.co/600x600?text=Keripik+Shiitake",
              isMain: true,
              order: 0,
            },
          ],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${products.length} products`);

  // Create Product Reviews
  await Promise.all([
    prisma.productReview.create({
      data: {
        productId: products[0].id,
        userId: users[3].id,
        rating: 5,
        content:
          "Jamurnya segar banget! Pengiriman cepat dan packing rapi. Recommended seller!",
        helpful: 8,
      },
    }),
    prisma.productReview.create({
      data: {
        productId: products[0].id,
        userId: users[4].id,
        rating: 4,
        content:
          "Kualitas bagus, harga terjangkau. Akan order lagi bulan depan.",
        helpful: 3,
      },
    }),
    prisma.productReview.create({
      data: {
        productId: products[1].id,
        userId: users[3].id,
        rating: 5,
        content:
          "Shiitake keringnya berkualitas ekspor memang! Aroma dan teksturnya luar biasa.",
        helpful: 12,
      },
    }),
    prisma.productReview.create({
      data: {
        productId: products[2].id,
        userId: users[0].id,
        rating: 5,
        content:
          "Bibit F1 terbaik yang pernah saya coba. Tingkat keberhasilan sangat tinggi.",
        helpful: 15,
      },
    }),
  ]);

  console.log("✅ Created product reviews");

  // Create Farmer Reviews
  await Promise.all([
    prisma.farmerReview.create({
      data: {
        farmerId: farmers[0].id,
        userId: users[3].id,
        rating: 5,
        content:
          "Pak Budi sangat sabar mengajari saya budidaya jamur. Mentor terbaik!",
      },
    }),
    prisma.farmerReview.create({
      data: {
        farmerId: farmers[0].id,
        userId: users[4].id,
        rating: 5,
        content:
          "Pelatihannya sangat komprehensif. Sekarang saya sudah bisa budidaya jamur sendiri.",
      },
    }),
    prisma.farmerReview.create({
      data: {
        farmerId: farmers[1].id,
        userId: users[3].id,
        rating: 4,
        content:
          "Bu Siti sangat knowledgeable tentang shiitake. Konsultasinya worth it!",
      },
    }),
  ]);

  console.log("✅ Created farmer reviews");

  // Create Conversations & Messages
  const conversation = await prisma.conversation.create({
    data: {
      productId: products[0].id,
      participants: {
        create: [{ userId: users[3].id }, { userId: users[0].id }],
      },
    },
  });

  await Promise.all([
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: users[3].id,
        content: "Halo pak, jamur tiramnya masih ready stock?",
        type: "text",
      },
    }),
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: users[0].id,
        content:
          "Halo bu Dewi! Ready stock selalu. Mau pesan berapa kg? Kalau lebih dari 5kg ada diskon khusus 😊",
        type: "text",
      },
    }),
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: users[3].id,
        content: "Wah boleh! Saya mau order 10kg ya pak untuk restoran saya",
        type: "text",
      },
    }),
  ]);

  console.log("✅ Created sample conversation with messages");

  // Create Wishlists & Bookmarks
  await Promise.all([
    prisma.wishlist.create({
      data: { productId: products[1].id, userId: users[3].id },
    }),
    prisma.wishlist.create({
      data: { productId: products[2].id, userId: users[4].id },
    }),
    prisma.bookmark.create({
      data: { postId: posts[0].id, userId: users[3].id },
    }),
    prisma.bookmark.create({
      data: { postId: posts[2].id, userId: users[4].id },
    }),
  ]);

  console.log("✅ Created wishlists & bookmarks");

  console.log("\n🎉 Seed completed successfully!");
  console.log("📊 Summary:");
  console.log(`   - ${users.length} users`);
  console.log(`   - ${farmers.length} farmers (with skills, certs, gallery)`);
  console.log(`   - ${posts.length} forum posts (with tags & comments)`);
  console.log(`   - ${products.length} products (with images, specs, reviews)`);
  console.log("   - 1 conversation with messages");
  console.log("   - Wishlists & bookmarks created");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
