// Sitede kullanılan videolar — kaynak: Supabase kreatif_kutuphane (site_uygun = true, video_url dolu).
// Yalnız gerçek hasta röportajları; transkript kaynaktaki gibidir. `sayfa`: "dil:yol".
const K = "https://d2ol7oe51mr4n9.cloudfront.net/user_3DVL2O5LYh7q7TWYdc0qRdkPg8r/";
export const videos = [
  {
    id: "implant-korkusu",
    sayfa: "tr:all-on-4-fiyatlari/",
    title: "İmplant korkusu: bir hastamız anlatıyor",
    description: "İmplant yaptırmaktan korkup erteleyen bir MediDent İstanbul hastası tedavi sonrasını anlatıyor.",
    src: K + "957949d0-3796-4dee-832b-03826eaa1dac.mp4",
    poster: K + "f0e6bc4b-709a-43a3-afce-8966075fa6cc.jpg",
    seconds: 23,
    uploadDate: "2026-12-07T12:00:00+03:00",
    transcript: "Aslında implant korkum vardı benim, korkuyordum, yaptırmak istemiyordum. Korkumdan dolayı yapmıyordum, hep erteliyordum. İyi ki de yaptırmışım, iyi ki de gelmişim. Az önce bir şeyler yiyip içtim, “oh” dedim, dünya varmış; o kadar güzel bir hismiş. Bugün çok daha mutlu oldum, sonunda kavuştum dişlerime.",
  },
  {
    id: "almanyadan-gelen-hasta",
    sayfa: "tr:blog/dis-tedavisi-icin-istanbula-gelmek/",
    title: "Almanya'dan diş tedavisine gelen hastamız anlatıyor",
    description: "Almanya'dan arkadaş tavsiyesiyle MediDent İstanbul'a gelen bir hasta tedavi sürecini anlatıyor.",
    src: K + "8fd71eb2-983c-4dae-acc5-3f71df436965.mp4",
    poster: K + "a39c95be-dcc9-4a99-a870-a5272e182fb3.jpg",
    seconds: 20,
    uploadDate: "2026-12-07T12:00:00+03:00",
    transcript: "4 ay öncesine kadar dişlerimle ilgili çok sorun yaşadım ve gülümsemeyi bilmiyordum bile. Almanya'dan geliyorum, arkadaş tavsiyesi üzerine geldim ama şu an işlemlerim bitti. Korktuğum gibi geçmedi, çok rahat ve güzel bir tedavi sürecim oldu.",
  },
];
export const videosFor = (lang, path) => videos.filter((v) => v.sayfa === `${lang}:${path}`);
