# create 
langkahnya :
- disini tidak ada pemeriksaan, apakah account sudah ada atau belum jadi asumsiku, hanya ada satu tes, berhasil/tidak

# find all
langkahnya :
- disini juga tidak ada percabangan jadi aku asumsikan hanya ada 1 test

# findOne
- petugas memeriksa lemari untuk memastikan id dengan user ini dengan method findFirst
- melempar not found execption jika tidak ditemukan 
- kalau ketemu kasih id accountnya 

# update
langkahnya : 
- Memanggil findOne untuk melakukan pengecekan, apakah id ditemukan atau tidak
- kalau aman baru update
2 tes

# remove
langkahnya : 
- Memanggil findOne untuk melakukan pengecekan, apakah id ditemukan atau tidak
- kalau ada baru hapus
2 tes

const mockPrismaService = {
    account: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    }
}