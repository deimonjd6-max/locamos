// ================= MAPA =================
const mapa = L.map('mapa').setView([-1.5, -80], 7);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(mapa);

// ================= VARIABLES GLOBALES =================
let marcadorUsuario;
let routingControl;
let destinoActual = null;
let nombreDestinoActual = "";
let ultimaDuracion = 0;

// ================= COLORES PROVINCIAS =================
const coloresProvincia = {
    "Esmeraldas": "green",
    "Manabí": "blue",
    "Guayas": "red",
    "Santa Elena": "orange",
    "Los Ríos": "purple",
    "El Oro": "brown",
    "Santo Domingo": "black"
};

// ================= VOZ =================
function narrar(texto){
    speechSynthesis.cancel();
    const voz = new SpeechSynthesisUtterance(texto);
    voz.lang = "es-ES";
    voz.rate = 1;
    speechSynthesis.speak(voz);
}

// ================= FORMATEAR TIEMPO =================
function formatearTiempo(segundos){
    const h = Math.floor(segundos / 3600);
    const m = Math.floor((segundos % 3600) / 60);
    const s = Math.floor(segundos % 60);

    return `${h} horas ${m} minutos ${s} segundos`;
}

function actualizarTiempo(segundos){
    document.getElementById("tiempoRuta").innerText =
        formatearTiempo(segundos);
}

// ================= OBTENER CALLE ACTUAL =================
async function obtenerCalle(lat, lng){
    try{
        const respuesta = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            {
                headers: {
                    "Accept": "application/json",
                    "User-Agent": "MiAppTurismo"
                }
            }
        );

        const datos = await respuesta.json();

        if(datos.address){
            return datos.address.road ||
                   datos.address.neighbourhood ||
                   datos.address.suburb ||
                   "ubicación desconocida";
        }

        return "ubicación desconocida";
    }catch(e){
        return "ubicación desconocida";
    }
}

// ================= ATRACTIVOS =================
const atractivos = [

/* ===================== ESMERALDAS ===================== */

{
nombre:"Faro de San Lorenzo",
provincia:"Esmeraldas",
lat:1.2869,
lng:-78.8356,
radio:20000,
historia:"Construido a mediados del siglo XX para orientar la navegación en la frontera norte. Se convirtió en atractivo por sus vistas panorámicas al océano y su valor estratégico histórico.",
img1:"faro_san_lorenzo1.jpg",
img2:"faro_san_lorenzo2.jpg"
},

{
nombre:"Catedral Cristo Rey",
provincia:"Esmeraldas",
lat:0.9592,
lng:-79.6539,
radio:20000,
historia:"Construida en el siglo XX como principal templo católico de la ciudad. Es considerada atractivo por su arquitectura moderna y por ser centro de celebraciones religiosas tradicionales.",
img1:"cristo_rey1.jpg",
img2:"cristo_rey2.jpg"
},

{
nombre:"Malecón de Las Palmas",
provincia:"Esmeraldas",
lat:0.9686,
lng:-79.6519,
radio:20000,
historia:"Remodelado en los años 2000 como espacio turístico urbano. Integra áreas recreativas y vista al mar, siendo uno de los principales puntos de encuentro social.",
img1:"malecon_laspalmas1.jpg",
img2:"malecon_laspalmas2.jpg"
},

{
nombre:"Monumento a la Marimba",
provincia:"Esmeraldas",
lat:0.9595,
lng:-79.6542,
radio:20000,
historia:"Erigido para resaltar la cultura afroecuatoriana. Representa la música tradicional declarada Patrimonio Cultural y es símbolo identitario provincial.",
img1:"marimba1.jpg",
img2:"marimba2.jpg"
},

{
nombre:"Casa de la Cultura Esmeraldas",
provincia:"Esmeraldas",
lat:0.9588,
lng:-79.6535,
radio:20000,
historia:"Fundada en el siglo XX como espacio artístico. Promueve exposiciones y música tradicional, siendo un centro cultural importante.",
img1:"casa_cultura_esme1.jpg",
img2:"casa_cultura_esme2.jpg"
},

{
nombre:"Puente sobre el río Esmeraldas",
provincia:"Esmeraldas",
lat:0.9853,
lng:-79.6528,
radio:20000,
historia:"Inaugurado en 1970 como obra clave de conectividad. Es símbolo del desarrollo urbano moderno de la provincia.",
img1:"puente_esmeraldas1.jpg",
img2:"puente_esmeraldas2.jpg"
},

/* ===================== MANABÍ ===================== */

{
nombre:"Ciudad Alfaro",
provincia:"Manabí",
lat:-1.0433,
lng:-80.6592,
radio:20000,
historia:"Construida en 2007 como complejo cívico en Montecristi. Alberga el mausoleo de Eloy Alfaro y es símbolo histórico del liberalismo ecuatoriano.",
img1:"ciudad_alfaro1.jpg",
img2:"ciudad_alfaro2.jpg"
},

{
nombre:"Museo Centro Cultural Manta",
provincia:"Manabí",
lat:-0.9621,
lng:-80.7128,
radio:20000,
historia:"Inaugurado en 2004 por el Banco Central. Exhibe piezas de la cultura Manteña y es clave para conocer el pasado precolombino.",
img1:"museo_manta1.jpg",
img2:"museo_manta2.jpg"
},

{
nombre:"Catedral La Dolorosa",
provincia:"Manabí",
lat:-1.0546,
lng:-80.4545,
radio:20000,
historia:"Reconstruida tras el terremoto de 2016 en Portoviejo. Representa la fe y resiliencia del pueblo manabita.",
img1:"catedral_portoviejo1.jpg",
img2:"catedral_portoviejo2.jpg"
},

{
nombre:"Malecón Bahía de Caráquez",
provincia:"Manabí",
lat:-0.6007,
lng:-80.4237,
radio:20000,
historia:"Desarrollado en los años 2000 para impulsar el turismo. Es uno de los paseos más visitados del norte manabita.",
img1:"malecon_bahia1.jpg",
img2:"malecon_bahia2.jpg"
},

{
nombre:"Museo Agua Blanca",
provincia:"Manabí",
lat:-1.5332,
lng:-80.7361,
radio:20000,
historia:"Creado por la comunidad en los años 90. Exhibe restos arqueológicos de la cultura Manteña y es ejemplo de turismo comunitario.",
img1:"agua_blanca1.jpg",
img2:"agua_blanca2.jpg"
},

{
nombre:"Puerto de Manta",
provincia:"Manabí",
lat:-0.9475,
lng:-80.7203,
radio:20000,
historia:"Modernizado en el siglo XX, es uno de los principales puertos del país y recibe cruceros turísticos internacionales.",
img1:"puerto_manta1.jpg",
img2:"puerto_manta2.jpg"
},

/* ===================== SANTA ELENA ===================== */

{
nombre:"Museo Amantes de Sumpa",
provincia:"Santa Elena",
lat:-2.2260,
lng:-80.8585,
radio:20000,
historia:"Fundado en 1997 tras hallazgos arqueológicos. Resguarda uno de los entierros humanos más antiguos de América.",
img1:"sumpa1.jpg",
img2:"sumpa2.jpg"
},

{
nombre:"Malecón de Salinas",
provincia:"Santa Elena",
lat:-2.2148,
lng:-80.9516,
radio:20000,
historia:"Desarrollado en el siglo XX como paseo turístico. Es uno de los destinos urbanos más visitados del país.",
img1:"malecon_salinas1.jpg",
img2:"malecon_salinas2.jpg"
},

{
nombre:"Faro Punta Santa Elena",
provincia:"Santa Elena",
lat:-2.2008,
lng:-81.0112,
radio:20000,
historia:"Construido para guiar la navegación costera. Es atractivo por sus vistas panorámicas y valor histórico marítimo.",
img1:"faro_santaelena1.jpg",
img2:"faro_santaelena2.jpg"
},

{
nombre:"Museo Paleontológico Megaterio",
provincia:"Santa Elena",
lat:-2.2330,
lng:-80.9101,
radio:20000,
historia:"Inaugurado en 2008. Exhibe fósiles prehistóricos hallados en la península de Santa Elena.",
img1:"megaterio1.jpg",
img2:"megaterio2.jpg"
},

{
nombre:"Iglesia San Jacinto Colonche",
provincia:"Santa Elena",
lat:-1.9746,
lng:-80.6815,
radio:20000,
historia:"Templo colonial restaurado que simboliza la tradición religiosa y arquitectónica de la península.",
img1:"san_jacinto1.jpg",
img2:"san_jacinto2.jpg"
},

{
nombre:"Base Naval de Salinas",
provincia:"Santa Elena",
lat:-2.2046,
lng:-80.9875,
radio:20000,
historia:"Instalada en el siglo XX como punto estratégico militar. También despierta interés turístico por su historia naval.",
img1:"base_naval1.jpg",
img2:"base_naval2.jpg"
},

/* ===================== GUAYAS ===================== */

{
nombre:"Malecón 2000",
provincia:"Guayas",
lat:-2.1894,
lng:-79.8803,
radio:20000,
historia:"Inaugurado en 1999 como proyecto de regeneración urbana. Es el principal icono turístico moderno de Guayaquil.",
img1:"malecon2000_1.jpg",
img2:"malecon2000_2.jpg"
},

{
nombre:"Catedral Metropolitana de Guayaquil",
provincia:"Guayas",
lat:-2.1900,
lng:-79.8822,
radio:20000,
historia:"Reconstruida en el siglo XX en estilo neogótico. Es el principal templo religioso de la ciudad.",
img1:"catedral_gye1.jpg",
img2:"catedral_gye2.jpg"
},

{
nombre:"Barrio Las Peñas",
provincia:"Guayas",
lat:-2.1807,
lng:-79.8769,
radio:20000,
historia:"Fundado en el siglo XVI, es el barrio más antiguo de Guayaquil. Conserva casas coloniales restauradas.",
img1:"laspenas1.jpg",
img2:"laspenas2.jpg"
},

{
nombre:"La Perla",
provincia:"Guayas",
lat:-2.1889,
lng:-79.8796,
radio:20000,
historia:"Inaugurada en 2016. Es una rueda panorámica de 57 metros que ofrece vistas del río Guayas.",
img1:"laperla1.jpg",
img2:"laperla2.jpg"
},

{
nombre:"Parque Histórico Guayaquil",
provincia:"Guayas",
lat:-2.1406,
lng:-79.8665,
radio:20000,
historia:"Abierto en 1999. Recrea arquitectura tradicional costeña y patrimonio cultural.",
img1:"parque_historico1.jpg",
img2:"parque_historico2.jpg"
},

{
nombre:"Palacio Municipal de Guayaquil",
provincia:"Guayas",
lat:-2.1898,
lng:-79.8815,
radio:20000,
historia:"Edificado a inicios del siglo XX. Es símbolo político y arquitectónico republicano.",
img1:"palacio_municipal1.jpg",
img2:"palacio_municipal2.jpg"
},

/* ===================== LOS RÍOS ===================== */

{
nombre:"Catedral San Lorenzo Quevedo",
provincia:"Los Ríos",
lat:-1.0283,
lng:-79.4638,
radio:20000,
historia:"Construida en el siglo XX. Es el principal templo religioso y referente arquitectónico de Quevedo.",
img1:"san_lorenzo_q1.jpg",
img2:"san_lorenzo_q2.jpg"
},

{
nombre:"Parque Central Babahoyo",
provincia:"Los Ríos",
lat:-1.8022,
lng:-79.5349,
radio:20000,
historia:"Espacio urbano histórico donde se realizan eventos cívicos y culturales tradicionales.",
img1:"parque_baba1.jpg",
img2:"parque_baba2.jpg"
},

{
nombre:"Puente Barreiro",
provincia:"Los Ríos",
lat:-1.8035,
lng:-79.5325,
radio:20000,
historia:"Obra moderna que mejoró la conectividad regional y simboliza el desarrollo urbano.",
img1:"barreiro1.jpg",
img2:"barreiro2.jpg"
},

{
nombre:"Casa de Olmedo",
provincia:"Los Ríos",
lat:-1.8028,
lng:-79.5352,
radio:20000,
historia:"Residencia histórica vinculada a José Joaquín de Olmedo. Representa el legado literario nacional.",
img1:"olmedo1.jpg",
img2:"olmedo2.jpg"
},

{
nombre:"Malecón de Quevedo",
provincia:"Los Ríos",
lat:-1.0280,
lng:-79.4645,
radio:20000,
historia:"Paseo ribereño construido para fomentar turismo urbano y recreación local.",
img1:"malecon_quevedo1.jpg",
img2:"malecon_quevedo2.jpg"
},

{
nombre:"Museo Municipal Babahoyo",
provincia:"Los Ríos",
lat:-1.8025,
lng:-79.5355,
radio:20000,
historia:"Espacio cultural que preserva la historia provincial y fortalece la identidad local.",
img1:"museo_baba1.jpg",
img2:"museo_baba2.jpg"
},

/* ===================== EL ORO ===================== */

{
nombre:"Puerto Bolívar",
provincia:"El Oro",
lat:-3.2586,
lng:-79.9590,
radio:20000,
historia:"Fundado en el siglo XIX. Es el principal puerto bananero del Ecuador y símbolo económico provincial.",
img1:"puerto_bolivar1.jpg",
img2:"puerto_bolivar2.jpg"
},

{
nombre:"Parque Juan Montalvo",
provincia:"El Oro",
lat:-3.2581,
lng:-79.9555,
radio:20000,
historia:"Espacio urbano central de Machala donde se realizan eventos y celebraciones tradicionales.",
img1:"montalvo1.jpg",
img2:"montalvo2.jpg"
},

{
nombre:"Catedral de Machala",
provincia:"El Oro",
lat:-3.2583,
lng:-79.9557,
radio:20000,
historia:"Construida en el siglo XX. Es el principal templo religioso de la provincia.",
img1:"catedral_machala1.jpg",
img2:"catedral_machala2.jpg"
},

{
nombre:"Faro de Jambelí",
provincia:"El Oro",
lat:-3.2525,
lng:-80.0008,
radio:20000,
historia:"Guía marítima histórica del archipiélago. Es atractivo por su valor costero y vistas panorámicas.",
img1:"faro_jambeli1.jpg",
img2:"faro_jambeli2.jpg"
},

{
nombre:"Malecón Puerto Bolívar",
provincia:"El Oro",
lat:-3.2589,
lng:-79.9580,
radio:20000,
historia:"Desarrollado para potenciar turismo y comercio. Es paseo tradicional del puerto.",
img1:"malecon_bolivar1.jpg",
img2:"malecon_bolivar2.jpg"
},

{
nombre:"Monumento al Bananero",
provincia:"El Oro",
lat:-3.2579,
lng:-79.9553,
radio:20000,
historia:"Escultura emblemática que representa la economía bananera. Es símbolo cultural y punto fotográfico.",
img1:"bananero1.jpg",
img2:"bananero2.jpg"
}

];
// ================= MARCADORES =================
let marcadores = [];

function cargarMarcadores(filtro="todas"){

    marcadores.forEach(m => mapa.removeLayer(m));
    marcadores = [];

    atractivos.forEach(lugar=>{

        if(filtro==="todas" || lugar.provincia===filtro){

            const marker = L.circleMarker([lugar.lat,lugar.lng],{
                color: coloresProvincia[lugar.provincia],
                radius:8
            }).addTo(mapa);

            marker.bindPopup(`
                <b>${lugar.nombre}</b><br>
                ${lugar.provincia}<br>
                <button onclick="irRuta(${lugar.lat},${lugar.lng},'${lugar.nombre}')">Ir</button>
            `);

            marker.on('click',()=>{
                document.getElementById("nombreLugar").innerText=lugar.nombre;
                document.getElementById("historiaLugar").innerText=lugar.historia;
                document.getElementById("latitudLugar").innerText=lugar.lat.toFixed(6);
                document.getElementById("longitudLugar").innerText=lugar.lng.toFixed(6);
                document.getElementById("galeria").innerHTML=
                `<img src="images/${lugar.img1}" class="imgLugar">
                 <img src="images/${lugar.img2}" class="imgLugar">`;
            });

            marcadores.push(marker);
        }
    });
}

cargarMarcadores();

// ================= GPS AUTOMÁTICO =================
navigator.geolocation.watchPosition(async pos=>{

    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;

    if(!marcadorUsuario){
        marcadorUsuario = L.marker([lat,lng]).addTo(mapa);
    } else {
        marcadorUsuario.setLatLng([lat,lng]);
    }

    if(destinoActual && routingControl){

        routingControl.setWaypoints([
            L.latLng(lat,lng),
            destinoActual
        ]);

        const distancia = marcadorUsuario.getLatLng().distanceTo(destinoActual);

        if(distancia < 50){
            narrar("Has llegado a " + nombreDestinoActual);
            destinoActual = null;
        }
    }

});

// ================= CAMBIAR UBICACIÓN MANUAL =================
mapa.on("click", async function(e){

    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    if(!marcadorUsuario){
        marcadorUsuario = L.marker([lat,lng]).addTo(mapa);
    } else {
        marcadorUsuario.setLatLng([lat,lng]);
    }

    const calle = await obtenerCalle(lat,lng);

    narrar("Ahora te encuentras en " + calle);

    if(destinoActual && routingControl){
        routingControl.setWaypoints([
            L.latLng(lat,lng),
            destinoActual
        ]);
    }

});

// ================= RUTA =================
function irRuta(latDestino, lngDestino, nombre){

    if(!marcadorUsuario){
        alert("Activa tu ubicación primero");
        return;
    }

    destinoActual = L.latLng(latDestino,lngDestino);
    nombreDestinoActual = nombre;

    if(routingControl){
        mapa.removeControl(routingControl);
    }

    routingControl = L.Routing.control({
        waypoints: [
            marcadorUsuario.getLatLng(),
            destinoActual
        ],
        routeWhileDragging: true,
        draggableWaypoints: true,
        show: false,
        createMarker: function(){ return null; }
    }).addTo(mapa);

    routingControl.on('routesfound', async function(e){

        const ruta = e.routes[0];
        const tiempoSegundos = ruta.summary.totalTime;

        actualizarTiempo(tiempoSegundos);

        const ubicacion = marcadorUsuario.getLatLng();
        const calle = await obtenerCalle(ubicacion.lat, ubicacion.lng);

        narrar(
            "Ruta iniciada hacia " + nombreDestinoActual +
            ". Tiempo estimado " + formatearTiempo(tiempoSegundos) +
            ". Te encuentras en " + calle
        );

    });

}
