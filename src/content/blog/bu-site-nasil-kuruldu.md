---
title: "Bu Site Nasıl Kuruldu?"
description: "Sade bir kişisel sitenin Astro, Markdown ve GitHub Actions ile nasıl yayımlandığına dair kısa bir not."
pubDate: 2026-12-12
---

Bu site, okunabilirliği öne çıkaran eski usul bir kişisel blog denemesi. Amaç gösterişli bir vitrin değil; yazının ve bağlantıların öne çıktığı sakin bir sayfa.

## Neden bu kadar sade?

Sayfada yalnızca siyah ve beyaz var. Hiyerarşiyi renkler, gölgeler ya da animasyonlar değil; yazı boyutu, boşluk ve ince çizgiler kuruyor.

- Ziyaret edilmiş bağlantılar dahil bütün bağlantılar siyah ve altı çizili.
- Her yazı tek sütunda, en fazla 65 karakter genişliğinde.
- Tarayıcıda çalışan JavaScript yok; sayfalar tamamen statik.
- Kod vurgulaması kapalı, çünkü kod da metnin geri kalanı gibi okunmalı.

## Yazılar nasıl yayımlanıyor?

Yazılar `src/content/blog/` klasöründeki Markdown dosyalarından geliyor. Yeni bir dosya eklemek yeterli; liste, RSS akışı ve site haritası derleme sırasında kendiliğinden güncelleniyor.

```bash
npm run build
```

Derleme çıktısı `dist/` klasörüne yazılıyor ve `main` dalına yapılan her push'ta GitHub Actions aracılığıyla GitHub Pages'e gönderiliyor.

### Bir yazının ön bilgileri

| Alan | Zorunlu | Açıklama |
| --- | --- | --- |
| `title` | Evet | Yazının başlığı |
| `description` | Evet | Meta açıklaması ve RSS özeti |
| `pubDate` | Evet | Yayın tarihi, `YYYY-AA-GG` biçiminde |
| `draft` | Hayır | `true` ise yazı hiçbir yerde görünmez; varsayılanı `false` |

Daha fazla ayrıntı için [Astro'nun içerik koleksiyonları belgelerine](https://docs.astro.build/en/guides/content-collections/) göz atabilirsiniz.

## Kısa bir not

Sadelik bir eksiklik değil, bilinçli bir sınır. Bu sınırı korumak için yeni özellik eklerken tek bir soruyu soruyorum: bu, yazıyı okumayı kolaylaştırıyor mu?
