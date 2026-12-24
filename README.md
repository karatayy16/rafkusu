# Rafkuşu

Bursa'da ilçeye göre market fiyatlarını karşılaştıran, telefonun ana ekranına eklenebilen web uygulaması.

- `index.html`: uygulamanın tamamı
- `sw.js`: çevrimdışı açılış ve arka planda ucuzlama kontrolü
- `veri/`: fiyatlar, marketler, hal fiyatları, mahalle ve ilçe verisi
- `araclar/veri_yaz.py`: fiyat verisini denetleyip `veri/` klasörüne yazar

Fiyatlar bilgi amaçlıdır, kasadaki fiyat farklı olabilir. Her kaydın kaynağı ve tarihi uygulamada yazar.

Kaynaklar: hal fiyatları Bursa Büyükşehir Belediyesi açık verisi. İlçe sınırları geoBoundaries, © OpenStreetMap katkıcıları (ODbL 1.0), sadeleştirildi. Mahalle listesi turkey-neighbourhoods (MIT). Yazı tipleri Jersey 15 ve Figtree (OFL, `yazi/` klasöründe).
