import { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WARNA } from '@/constants/warna';
import KartuProduk from '@/components/KartuProduk';
import BannerPromo from '@/components/BannerPromo';
import { LayarError, LayarMemuat } from '@/components/LayarStatus';
import { ambilDaftarProduk } from '@/lib/api';

export default function Beranda() {
  const router = useRouter();
  const [daftarProduk, setDaftarProduk] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [menyegarkan, setMenyegarkan] = useState(false);
  const [pesanError, setPesanError] = useState('');
  const [favorit, setFavorit] = useState([]);
  const [kataKunci, setKataKunci] = useState('');
  const [kategoriAktif, setKategoriAktif] = useState('semua');
  const [urutTermurah, setUrutTermurah] = useState(false);

  async function muatProduk() {
    setMemuat(true);
    setPesanError('');
    try {
      const data = await ambilDaftarProduk();
      setDaftarProduk(data);
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setMemuat(false);
    }
  }

  async function segarkan() {
    setMenyegarkan(true);
    setPesanError('');
    try {
      const data = await ambilDaftarProduk();
      setDaftarProduk(data);
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setMenyegarkan(false);
    }
  }

  useEffect(() => {
    muatProduk();
  }, []);

  const daftarKategori = [
    'semua',
    ...new Set(daftarProduk.map((produk) => produk.category)),
  ];

  function ubahFavorit(id) {
    if (favorit.includes(id)) {
      setFavorit(favorit.filter((idFavorit) => idFavorit !== id));
    } else {
      setFavorit([...favorit, id]);
    }
  }

  if (memuat) {
    return <LayarMemuat />;
  }

  if (pesanError) {
    return <LayarError pesan={pesanError} onCobaLagi={muatProduk} />;
  }

  const produkTampil = daftarProduk.filter(
    (produk) =>
      produk.title.toLowerCase().includes(kataKunci.toLowerCase()) &&
      (kategoriAktif === 'semua' || produk.category === kategoriAktif)
  );
  const produkDiurutkan = urutTermurah
    ? [...produkTampil].sort((a, b) => a.price - b.price)
    : produkTampil;

  return (
    <View style={styles.layar}>
      <View style={styles.kepala}>
        <Text style={styles.sapaan}>Halo, selamat datang 👋</Text>
        <Text style={styles.judul}>Temukan produk favoritmu</Text>
        <View style={styles.kotakCari}>
          <Ionicons name="search" size={20} color={WARNA.teksRedup} />
          <TextInput
            style={styles.inputCari}
            placeholder="Cari produk..."
            placeholderTextColor={WARNA.teksRedup}
            value={kataKunci}
            onChangeText={setKataKunci}
          />
          {kataKunci !== '' && (
            <Pressable onPress={() => setKataKunci('')} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={20}
                color={WARNA.teksRedup}
              />
            </Pressable>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daftarKategori}
        >
          {daftarKategori.map((kategori) => {
            const aktif = kategoriAktif === kategori;

            return (
              <Pressable
                key={kategori}
                style={[
                  styles.tombolKategori,
                  aktif && styles.tombolKategoriAktif,
                ]}
                onPress={() => setKategoriAktif(kategori)}
              >
                <Text
                  style={[
                    styles.teksKategori,
                    aktif && styles.teksKategoriAktif,
                  ]}
                >
                  {kategori === 'semua'
                    ? 'Semua'
                    : kategori.replace(/-/g, ' ')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable
          style={[
            styles.tombolTermurah,
            urutTermurah && styles.tombolTermurahAktif,
          ]}
          onPress={() => setUrutTermurah((aktif) => !aktif)}
        >
          <Ionicons
            name="swap-vertical"
            size={18}
            color={urutTermurah ? '#FFFFFF' : WARNA.utama}
          />
          <Text
            style={[
              styles.teksTermurah,
              urutTermurah && styles.teksTermurahAktif,
            ]}
          >
            Termurah
          </Text>
        </Pressable>
        <Text style={styles.jumlah}>
          {produkDiurutkan.length} produk ditemukan
        </Text>
      </View>

      <FlatList
        style={styles.daftar}
        contentContainerStyle={styles.isiDaftar}
        refreshing={menyegarkan}
        onRefresh={segarkan}
        data={produkDiurutkan}
        keyExtractor={(produk) => produk.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.barisKolom}
        ListHeaderComponent={
          <BannerPromo
            judul="Diskon Akhir Pekan"
            keterangan="Hemat hingga 30% untuk produk pilihan"
          />
        }
        renderItem={({ item }) => (
          <KartuProduk
            produk={item}
            favorit={favorit.includes(item.id)}
            onTekan={() => router.push(`/produk/${item.id}`)}
            onTekanFavorit={() => ubahFavorit(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.kosong}>
            <Ionicons name="search-outline" size={56} color={WARNA.garis} />
            <Text style={styles.judulKosong}>Produk tidak ditemukan</Text>
            <Text style={styles.teksKosong}>
              Coba kata kunci lain, misalnya "watch" atau "apple".
            </Text>
          </View>
        }
      />
    </View>
  );


}

const styles = StyleSheet.create({
  layar: {
    flex: 1,
  },
  isiDaftar: {
    paddingHorizontal: 16,
  },
  kepala: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  daftar: {
    flex: 1,
  },
  sapaan: {
    fontSize: 14,
    color: WARNA.teksRedup,
  },
  judul: {
    fontSize: 22,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginTop: 4,
    marginBottom: 16,
  },
  kotakCari: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: WARNA.kartu,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARNA.garis,
    paddingHorizontal: 12,
  },
  daftarKategori: {
    gap: 8,
    paddingRight: 4,
    marginTop: 12,
  },
  tombolKategori: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: WARNA.garis,
    backgroundColor: WARNA.kartu,
  },
  tombolKategoriAktif: {
    backgroundColor: WARNA.utama,
    borderColor: WARNA.utama,
  },
  teksKategori: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.teksRedup,
    textTransform: 'capitalize',
  },
  teksKategoriAktif: {
    color: WARNA.kartu,
  },
  tombolTermurah: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: WARNA.utama,
  },
  tombolTermurahAktif: {
    backgroundColor: WARNA.utama,
  },
  teksTermurah: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.utama,
  },
  teksTermurahAktif: {
    color: WARNA.kartu,
  },
  inputCari: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: WARNA.teks,
  },
  jumlah: {
    fontSize: 13,
    color: WARNA.teksRedup,
    marginTop: 12,
    marginBottom: 12,
  },
  barisKolom: {
    justifyContent: 'space-between',
  },
  kosong: {
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 32,
  },
  judulKosong: {
    fontSize: 16,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginTop: 12,
  },
  teksKosong: {
    fontSize: 14,
    color: WARNA.teksRedup,
    textAlign: 'center',
    marginTop: 4,
  },
});


