const { animate, onScroll } = anime;

const jumlah_frame = 852;
const canvas = document.querySelector(".isi-canvas");
const alat_gambar = canvas.getContext("2d");
const loading = document.querySelector(".loading");
const penutup = document.querySelector(".penutup");
const tombol = document.querySelector(".tombol");

const gambar = [];
const awal = { frame: 0 };
let sudah_bunyi = false;

const suara = new Howl({
    src: ["the-day-we-fell.ogg"],
    volume: 1.0
});

const jalur_frame = (n) => `keyframe/f_${String(n + 1).padStart(4, "0")}.webp`;

function ubah_canvas() {
    const pixel = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * pixel;
    canvas.height = canvas.clientHeight * pixel;
    render();
}

function render() {
    const img = gambar[Math.round(awal.frame)];
    if (!img) return;

    const besar = Math.max(canvas.width / img.width, canvas.height / img.height);
    const lebar = img.width * besar;
    const tinggi = img.height * besar;
    alat_gambar.drawImage(img, (canvas.width - lebar) / 2, (canvas.height - tinggi) / 2, lebar, tinggi);
}

function ngeload() {
    let load = 0;
    return new Promise((selesai) => {
        for (let n = 0; n < jumlah_frame; n++) {
            const img = new Image();
            img.onload = img.onerror = () => {
                load++;
                loading.textContent = `Loading ${Math.round((load / jumlah_frame) * 100)}%`;
                if (load === jumlah_frame) selesai();
            };
            img.src = jalur_frame(n);
            gambar.push(img);
        }
    });
}

function skrol() {
    animate(awal, {
        frame: jumlah_frame - 1,
        ease: "linear",
        duration: 1000,
        onUpdate: () => {
            render();

            // Begitu scroll melewati frame 1, langsung putar audio sekali
            if (awal.frame >= 1 && !sudah_bunyi) {
                suara.play();
                sudah_bunyi = true;
            }
        },
        autoplay: onScroll({
            target: ".area-skrol",
            enter: "top top",
            leave: "bottom bottom",
            sync: 0.13
        }),
    });
}



ngeload().then(() => {
    loading.remove();                 // Hapus layar loading
    penutup.style.display = "flex";   // Munculkan layar tombol mulai

    tombol.addEventListener("click", () => {
        // Buka kunci audio browser tanpa memutar suara dulu
        if (Howler.ctx && Howler.ctx.state === "suspended") {
            Howler.ctx.resume();
        }

        document.body.style.overflow = "auto"; // Buka kunci scroll halaman
        penutup.remove();             // Hapus penutup
        window.addEventListener("resize", ubah_canvas);
        ubah_canvas();
        skrol();
    }, { once: true });
});