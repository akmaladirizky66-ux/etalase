import { StyleSheet, Text, View } from 'react-native';
import { WARNA } from '@/constants/warna';

export default function BannerPromo({ judul, keterangan }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.judul}>{judul}</Text>
      <Text style={styles.keterangan}>{keterangan}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: WARNA.utama,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  judul: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  keterangan: {
    color: '#FFFFFF',
    fontSize: 14,
  },
});
