---
title: "ROV Testi ESP32 ile Sensör Okuma ve Arıza Tespiti"
description: "Kart Almadan ROV Testi: Wokwi'de ESP32 ile Sensör Okuma ve Arıza Tespiti"
pubDate: 2026-12-12
---

## ROV Nasıl Çalışır?

Bu bölümde örnek olarak hazırladığımız ROV sisteminin nasıl çalıştığından ve kullandığımız bileşenlerin ne işe yaradığından bahsedeceğiz. Ayrıca test sırasında hangi değerleri görmemiz gerektiğini ve sistemin normal şartlarda nasıl davranacağını inceleyeceğiz.

Öncelikle örnek projemizde kullandığımız devre yapısına bakalım.

![Yerel Görsel](img/img1.png)

| Bileşen | Adet | Görevi |
|:---|:---:|:---|
| ESP32 DevKit V4 | 1 | Ana kontrol kartı |
| Servo (ESC temsili) | 2 | Sol ve sağ motor kontrolü |
| MPU6050 | 1 | İvme ve açısal hız ölçümü |
| DS18B20 | 1 | Sıcaklık ölçümü |
| 4.7 kΩ direnç | 1 | Sıcaklık sensörü için pull-up direnci |
| Push Button | 1 | Su kaçağı simülasyonu |
| Potansiyometre | 3 | Derinlik ve motor akımı simülasyonu |
| Yeşil LED | 1 | Normal çalışma göstergesi |
| Kırmızı LED | 1 | Hata göstergesi |
| 220 Ω direnç | 2 | LED akım sınırlama |

### ESP32 – Ana Kontrol Kartı

![Yerel Görsel](img/img2.png)

ESP32, sistemimizin beyni olarak düşünülebilir. Sensörlerden gelen verileri okur, işler ve motorlara gerekli komutları gönderir. Aynı zamanda sistemde oluşabilecek hataları da takip eder.

Kullandığımız pin bağlantıları şu şekildedir:

| ESP32 Pini | Bağlı Olduğu Bileşen | Görevi |
|---|---|---|
| GPIO 4 | DS18B20 | Sıcaklık verisi |
| GPIO 18 | Sol Servo | Sol motor kontrolü |
| GPIO 19 | Sağ Servo | Sağ motor kontrolü |
| GPIO 21 | MPU6050 SDA | I2C veri hattı |
| GPIO 22 | MPU6050 SCL | I2C saat hattı |
| GPIO 27 | Push Button | Su kaçağı simülasyonu |
| GPIO 34 | Derinlik Potansiyometresi | Derinlik simülasyonu |
| GPIO 35 | Sol Akım Potansiyometresi | Sol motor akım simülasyonu |
| GPIO 32 | Sağ Akım Potansiyometresi | Sağ motor akım simülasyonu |
| GPIO 25 | Yeşil LED | Normal çalışma durumu |
| GPIO 26 | Kırmızı LED | Hata durumu |

### İki Adet Servo Motor (ESC Temsili)

![Yerel Görsel](img/img3.png)

Devremizde iki adet servo bulunuyor:

- **escL:** Sol motoru temsil ediyor.
- **escR:** Sağ motoru temsil ediyor.

Bu iki servo sayesinde sol ve sağ motorları birbirinden bağımsız kontrol edebiliyoruz. Örneğin motorlara farklı komutlar göndererek aracın dönüş hareketlerini simüle edebiliriz.

**Önemli:** Wokwi'deki servo bileşenleri gerçek ESC ve su altı motorlarının birebir simülasyonu değildir. Burada amacımız PWM kontrol mantığını test etmek ve motorlara gönderdiğimiz komutları incelemektir.

### MPU6050 – İvme ve Hareket Sensörü

![Yerel Görsel](img/img5.png)

MPU6050, aracın hareketlerini ve eğimini takip etmek için kullandığımız sensördür. İçerisinde iki farklı ölçüm birimi bulunur:

- **İvmeölçer (Accelerometer):** X, Y ve Z eksenlerindeki ivmeyi ölçer.
- **Jiroskop (Gyroscope):** X, Y ve Z eksenlerindeki açısal hızı ölçer.

Bu sensör sayesinde aracın sağa, sola, öne veya arkaya eğilmesini takip edebiliriz. İlerleyen aşamalarda bu verileri kullanarak aracın dengesini korumaya yönelik kontroller de geliştirebiliriz.

### DS18B20 – Sıcaklık Sensörü

![Yerel Görsel](img/img6.png)

DS18B20, suyun sıcaklığını ölçmek için kullandığımız dijital sıcaklık sensörüdür. Ölçtüğü verileri OneWire haberleşme protokolü üzerinden ESP32'ye gönderir.

**4.7 kΩ direnç neden kullanılıyor?**

DS18B20'nin düzgün haberleşebilmesi için veri hattının normal durumda HIGH seviyesinde tutulması gerekir. Bu nedenle sensörün veri pini ile 3.3V arasına 4.7 kΩ direnç bağlanır.

Bu dirence *pull-up direnci* denir ve veri iletişiminin düzgün gerçekleşmesine yardımcı olur.

### Derinlik Sensörü – Potansiyometre

![Yerel Görsel](img/img4.png)

Gerçek bir ROV'da derinliği ölçmek için basınç sensörü kullanılır. Ancak örnek projemizde bunun yerine potansiyometre kullanıyoruz.

Potansiyometreyi çevirdikçe ESP32'nin okuduğu analog değer değişiyor. Biz de bu değeri kullanarak sanal bir derinlik oluşturuyoruz.

Örneğin:

| ADC Değeri | Simüle Edilen Derinlik |
|---|---|
| 0 | 0 metre |
| 2048 | Yaklaşık 5 metre |
| 4095 | Yaklaşık 10 metre |

Bu değerler, yazılımımızda kullandığımız 0–10 metre ölçeklendirmesine göre belirlenmiştir. Böylece farklı derinlik değerlerini kolayca test edebiliyoruz.

### İki Potansiyometre – Motor Akımı Simülasyonu

Devremizde derinlik için kullandığımız potansiyometrenin yanında iki potansiyometre daha bulunuyor:

- **curL:** Sol motorun akımını simüle ediyor.
- **curR:** Sağ motorun akımını simüle ediyor.

Bu potansiyometreler sayesinde iki motorun akım değerlerini ayrı ayrı değiştirebiliyoruz.

Böylece:

- Sol ve sağ motorun akımını takip edebiliriz.
- Aşırı akım durumunu simüle edebiliriz.
- Sadece sorun yaşayan motoru durdurmayı test edebiliriz.
- Hata durumunda sistemin nasıl tepki verdiğini inceleyebiliriz.

Burada dikkat etmemiz gereken nokta, potansiyometrelerin gerçek akım ölçmediğidir. Yalnızca yazılımımızı test etmek için kullanıyoruz. Gerçek ROV sisteminde bunun için akım sensörü kullanmamız gerekir.

Bu projede haberleşme protokolleri, her donanımın çalışma prensibine ve veri aktarım ihtiyacına uygun olacak şekilde seçilmiştir. **I2C**, **OneWire**, **PWM**, **UART** ve planlanan **MAVLink** protokollerinin tercih edilme nedenleri aşağıda açıklanmıştır.

---

## 1. I2C (Inter-Integrated Circuit)

* **Kullanıldığı Bileşen:** MPU6050

I2C protokolü, ESP32 ile MPU6050 arasındaki haberleşmeyi sağlamak amacıyla kullanılmıştır.

### Neden I2C tercih edilmiştir?

* MPU6050, I2C haberleşmesini destekleyen bir sensördür.
* Yalnızca iki haberleşme hattı (`SDA` ve `SCL`) kullanarak veri aktarımı sağlar.
* İvmeölçer ve jiroskop verilerinin düzenli olarak okunmasına olanak tanır.
* Az sayıda GPIO pini kullanıldığı için ESP32'nin diğer donanımlarına daha fazla pin kalır.

```cpp
Wire.begin(21, 22);
mpu.begin();
mpu.getEvent(&a, &g, &t);
```

---

## 2. OneWire

* **Kullanıldığı Bileşen:** DS18B20 sıcaklık sensörü

OneWire protokolü, ESP32 ile DS18B20 arasındaki sıcaklık verisi aktarımını sağlamak amacıyla kullanılmıştır.

### Neden OneWire tercih edilmiştir?

* DS18B20 sensörü OneWire protokolünü destekler.
* Tek bir veri hattı üzerinden haberleşme sağlar.
* ESP32 üzerinde fazla GPIO pini kullanılmasını önler.
* Birden fazla DS18B20 sensörünün aynı veri hattına bağlanabilmesine imkân tanır.
* Sıcaklık ölçümü için basit ve uygun bir haberleşme yöntemidir.

```cpp
OneWire oneWire(PIN_TEMP);
DallasTemperature tempSensor(&oneWire);

tempSensor.begin();
sicaklik = tempSensor.getTempCByIndex(0);
```

---

## 3. PWM (Pulse Width Modulation)

* **Kullanıldığı Bileşen:** Sol ve sağ ESC

PWM, ESP32'nin ESC'lere motor kontrol sinyali göndermesi için kullanılmıştır.

### Neden PWM tercih edilmiştir?

* ESC'ler, motor kontrol komutlarını PWM sinyali üzerinden alabilir.
* Darbe genişliği değiştirilerek motorun çalışma komutu ayarlanabilir.
* Sol ve sağ motor birbirinden bağımsız kontrol edilebilir.
* İleri, geri ve nötr komutları destekleyen uygun ESC modelleriyle çift yönlü motor kontrolü gerçekleştirilebilir.
* Motor kontrolü için basit ve yaygın bir yöntemdir.

```cpp
escL.writeMicroseconds(l);
escR.writeMicroseconds(r);
```

---

## 4. UART (Universal Asynchronous Receiver-Transmitter)

* **Kullanıldığı Bileşen:** ESP32 ve bilgisayar

UART, ESP32 ile bilgisayar arasında seri haberleşme sağlamak amacıyla kullanılmıştır.

### Neden UART tercih edilmiştir?

* ESP32 ile bilgisayar arasında seri veri aktarımını sağlar.
* Sensör verilerinin bilgisayara gönderilmesine imkân tanır.
* Bilgisayardan motor kontrol komutları alınabilir.
* Hata mesajları ve sistem durumları takip edilebilir.
* Basit yapısı sayesinde test ve hata ayıklama işlemlerini kolaylaştırır.

```cpp
Serial.begin(115200);
Serial.available();
Serial.readStringUntil('\n');
Serial.printf();
```

---

## 5. MAVLink

* **Kullanım Amacı:** ESP32 ile yer kontrol istasyonu arasındaki haberleşme

MAVLink mevcut kodda henüz kullanılmamaktadır. Sistemin ilerleyen aşamalarında yer kontrol istasyonu ile haberleşme sağlamak amacıyla entegre edilmesi planlanmaktadır.

### Neden MAVLink tercih edilebilir?

* İnsansız araçlar için geliştirilmiş standart bir mesajlaşma protokolüdür.
* Sensör ve araç durum bilgilerinin standart mesajlarla aktarılmasını sağlar.
* Yer kontrol istasyonundan gelen komutların alınmasına imkân tanır.
* Telemetri verilerinin düzenli ve yapılandırılmış biçimde iletilmesini sağlar.
* QGroundControl gibi yer kontrol yazılımlarıyla entegrasyona olanak tanır.
* Örneğin MPU6050'den alınan roll ve pitch değerleri MAVLink'in `ATTITUDE` mesajıyla yer kontrol istasyonuna aktarılabilir.

Bu projeinin kaynak kodlarına githuba yükledim test etmek için bu bağlantı adresinden ulaşabilirsinz.

https://github.com/burakwa/rov_devre