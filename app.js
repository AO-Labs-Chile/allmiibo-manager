// === Configuration & Constants ===
const APP_VERSION = "v1.4.7";
const NUS_SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const NUS_CHAR_TX_UUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
const NUS_CHAR_RX_UUID = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

// Fuente de descarga de Amiibos (Internet Archive)
const BASE_DOWNLOAD_URL = "https://archive.org/download/nintendo-amiibo-nfc-vault/Amiibo%20Bin.zip/";
let baseDownloadUrl = BASE_DOWNLOAD_URL;

const FRAME_HEADER_SIZE = 4;
const COMMAND_TIMEOUT_MS = 10000;
const FORMAT_TIMEOUT_MS = 45000;

// Maximum byte sizes on solosky firmware
const MAX_FILE_NAME_BYTES = 47;
const MAX_FILE_PATH_BYTES = 63;
const MAX_FOLDER_PATH_BYTES = 55;

// Direct high-accuracy figurine artwork mapping for special / unreleased-in-API / disambiguated titles
const DIRECT_AMIIBO_ARTWORK = {
    "link link awakening": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01000000-03990902.png",
        character: "Link",
        amiiboSeries: "Legend Of Zelda"
    },
    "link awakening": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01000000-03990902.png",
        character: "Link",
        amiiboSeries: "Legend Of Zelda"
    },
    "zelda loftwing amiibo": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01010300-04140902.png",
        character: "Zelda",
        amiiboSeries: "Legend Of Zelda"
    },
    "zelda loftwing": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01010300-04140902.png",
        character: "Zelda",
        amiiboSeries: "Legend Of Zelda"
    },
    "zelda and loftwing": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01010300-04140902.png",
        character: "Zelda",
        amiiboSeries: "Legend Of Zelda"
    },
    "wolf link": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01030000-024f0902.png",
        character: "Midna & Wolf Link",
        amiiboSeries: "Legend Of Zelda"
    },
    "mod max level wolf link": {
        image: "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/master/images/icon_01030000-024f0902.png",
        character: "Midna & Wolf Link",
        amiiboSeries: "Legend Of Zelda"
    },
    "young zelda": {
        image: "images/amiibos/icon_01010000-04ff0902.png",
        character: "Zelda",
        amiiboSeries: "Legend Of Zelda"
    }
};

function getDirectAmiiboArtwork(normCleanName, category = "", subPath = "") {
    const ctx = `${category} ${subPath}`.toLowerCase();
    // Disambiguate Ocarina of Time Young Link vs Super Smash Bros. Young Link
    if (normCleanName === "young link" && !ctx.includes("smash")) {
        if (ctx.includes("zelda") || ctx.includes("ocarina") || ctx.includes("oot")) {
            return {
                image: "images/amiibos/icon_01000000-04fd0902.png",
                character: "Link",
                amiiboSeries: "Legend Of Zelda"
            };
        }
    }
    return DIRECT_AMIIBO_ARTWORK[normCleanName] || null;
}

// Embedded binary fallback for known Archive.org on-the-fly zip extraction issues
const FALLBACK_BINS = {
    "Link (Link’s Awakening)": "BN+E13J1TIDLSA/g8RD/7qUAAQCvMQs9F3D2rA6RZW7FXsE1MWzFebFYufPBPt9R8GxCyt11K/H+F4tfbXIoKYjURq5D/lKlvRur1X/svI5u3pw5AQMAAANzAgINEsYX3puCI7s/CH6ZXzeJg3WdnATpg2rU+YBqpau6WTKhuJnTz8/vvm5TzG8PU/JS/E9DMNheO2xE+ovAaCSjTNUqbZ7sLv+nGMIunPEHNJGVBEV+dMmQZZ8uLBK/E9sVFtt9IVuk4Ely5iqVYozNKjLv3/0Xkyytpbt8bCGD9BKlm5/Nx3EL9LZzV/EmG474iehxWh7V93AJOMzqPTEpJr7ufD67i+/pDSfJddc+JDZmtWGg1CWNtAiZGQMoasNXn2MMnWWtowap7F2YgZ8SdDA0adpCOQc1KAhdLOwnebk+QjlmqpKuMOJol4ENBKwhqUI5DhWUJUjcvQH04BNHpM0J+DTnafjzDULcu7IMcAfMzVI+gvo5KRMxhQbmJNgiVfk2MnjSZpmdsJU6AN6FP7yOwGkyArEJeuSHKo47iD28xqy8w10zUV3L5InAdN8SOWOhncsme+HQGMFZwbb3JAT4Cf8t5DPpzqjbKtwfUWeSSv/iO1W6qzRMOsqhMs5UuEd/maIfRPLHFIy3tDjFg1ci/5XU3ZrxzAOwhTR5xeRp+T45r0F23TJfGwEAD70AAAAEXwAAAAAAAAAAAAAA",
    "Link (Link's Awakening)": "BN+E13J1TIDLSA/g8RD/7qUAAQCvMQs9F3D2rA6RZW7FXsE1MWzFebFYufPBPt9R8GxCyt11K/H+F4tfbXIoKYjURq5D/lKlvRur1X/svI5u3pw5AQMAAANzAgINEsYX3puCI7s/CH6ZXzeJg3WdnATpg2rU+YBqpau6WTKhuJnTz8/vvm5TzG8PU/JS/E9DMNheO2xE+ovAaCSjTNUqbZ7sLv+nGMIunPEHNJGVBEV+dMmQZZ8uLBK/E9sVFtt9IVuk4Ely5iqVYozNKjLv3/0Xkyytpbt8bCGD9BKlm5/Nx3EL9LZzV/EmG474iehxWh7V93AJOMzqPTEpJr7ufD67i+/pDSfJddc+JDZmtWGg1CWNtAiZGQMoasNXn2MMnWWtowap7F2YgZ8SdDA0adpCOQc1KAhdLOwnebk+QjlmqpKuMOJol4ENBKwhqUI5DhWUJUjcvQH04BNHpM0J+DTnafjzDULcu7IMcAfMzVI+gvo5KRMxhQbmJNgiVfk2MnjSZpmdsJU6AN6FP7yOwGkyArEJeuSHKo47iD28xqy8w10zUV3L5InAdN8SOWOhncsme+HQGMFZwbb3JAT4Cf8t5DPpzqjbKtwfUWeSSv/iO1W6qzRMOsqhMs5UuEd/maIfRPLHFIy3tDjFg1ci/5XU3ZrxzAOwhTR5xeRp+T45r0F23TJfGwEAD70AAAAEXwAAAAAAAAAAAAAA",
    "Green Yarn Yoshi": "BGAC+PMh4IgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0AAAAH2BQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAfYFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Pink Yarn Yoshi": "BN5Rh9DoH4gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0EAAAH3BQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQQAAAfcFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Light-Blue Yarn Yoshi": "BH0/WzeLdIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0IAAAH4BQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQgAAAfgFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Mega Yarn Yoshi": "BP2hU30JjYgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0MAAAJqBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQwAAAmoFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Poochy": "BFA0xPGwRYgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0QAAAMFBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADRAAAAwUFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Gakuto Sōgetsu": "BJNtHJyd7IgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUAAAAPLCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAA8sKAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Gakuto Sogetsu": "BJNtHJyd7IgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUAAAAPLCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAA8sKAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Tatsuhisa “Luke” Kamijō": "BB8fYc7I/ogAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUEAAAPMCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQQAAA8wKAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Tatsuhisa \"Luke\" Kamijo": "BB8fYc7I/ogAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUEAAAPMCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQQAAA8wKAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Yuga Ohdo": "BIlCMG9kq4gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUIAAAPNCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQgAAA80KAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Romin Kirishima": "BAdyuQVssYgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUMAAAPOCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQwAAA84KAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Roa Kirishima": "BKqVwBGIL4gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUQAAAPPCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJRAAAA88KAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Nail Saionji": "BGfVyG8VuIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUUAAAPQCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJRQAAA9AKAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "Asana Mutsuba": "BIPs4kGmB4gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUYAAAPRCgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJRgAAA9EKAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
};

// Category Short-name Mappings (to avoid path length exceedance)
const CATEGORY_MAPPINGS = {
    "Super Smash Bros Amiibo": "Smash",
    "The Legend of Zelda Amiibo": "Zelda",
    "Animal Crossing Amiibo": "AC",
    "Yoshi’s Wooly World Amiibo": "Yoshi",
    "Monster Hunter Amiibo": "MH",
    "Fire Emblem Amiibo": "FE",
    "Mario Sports Superstars Amiibo": "MarioSports",
    "Detective Pikachu Amiibo": "Pikachu",
    "Yu-Gi-Oh! Amiibo": "Yugioh",
    "Shovel Knight Amiibo": "Shovel",
    "Chibi-Robo! Amiibo": "Chibi",
    "BoxBoy! Amiibo": "BoxBoy",
    "Dark Souls Amiibo": "DarkSouls",
    "Super Mario Amiibo": "Mario",
    "Kirby Amiibo": "Kirby",
    "Metroid Amiibo": "Metroid",
    "Pikmin Amiibo": "Pikmin",
    "Skylanders Amiibo": "Skylanders",
    "Splatoon Amiibo": "Splatoon",
    "Xenoblade Chronicles": "Xenoblade"
};

const VFS_ERRORS = {
    0: "OK",
    1: "Error de comando",
    [-1]: "Error de hardware del dispositivo",
    [-2]: "Memoria insuficiente en dispositivo",
    [-3]: "Fin de archivo",
    [-4]: "El archivo/carpeta ya existe",
    [-5]: "Nombre demasiado largo",
    [-6]: "Disco no encontrado",
    [-7]: "Almacenamiento corrupto",
    [-90]: "Archivo/Carpeta no encontrado",
    [-91]: "Espacio insuficiente en disco",
    [-99]: "Operación no soportada",
};

// === Internationalization (i18n) Dictionary ===
const TRANSLATIONS = {
    es: {
        sidebar_navigation: "Navegación",
        tab_local: "Explorar Dispositivo",
        tab_online: "Catálogo Amiibos",
        btn_donate: "Donar",
        btn_donate_footer: "Apoyar / Donar",
        btn_donate_title: "Apoyar el proyecto en Ko-fi",
        footer_developed_by: 'Desarrollado en <svg width="15" height="11" viewBox="0 0 640 480" style="border-radius: 2px; vertical-align: middle; display: inline-block; margin: 0 2px;"><path fill="#0039a6" d="M0 0h213.3v240H0z"/><path fill="#fff" d="M213.3 0H640v240H213.3z"/><path fill="#d52b1e" d="M0 240h640v240H0z"/><path fill="#fff" d="m106.7 54 18.5 56.9h59.9l-48.5 35.2 18.5 56.9-48.4-35.2-48.5 35.2 18.5-56.9-48.5-35.2h59.9z"/></svg> con <span style="color: #ff5e5b;">♥</span> por',
        btn_help: "Ayuda y Tutorial",
        btn_help_title: "Ayuda y Tutorial Allmiibo",
        btn_simulator: "Simulador Virtual",
        btn_connect: "Conectar Allmiibo",
        btn_disconnect: "Desconectar",
        sidebar_device: "Dispositivo",
        status_disconnected: "Desconectado",
        status_connected: "Conectado",
        status_mock: "Conectado (Simulador)",
        device_version: "Versión:",
        btn_update_fw: "Actualizar",
        badge_update_new: "¡NUEVA!",
        badge_update_uptodate: "(Al día)",
        sidebar_storage: "Almacenamiento (LFS)",
        storage_used_label: "usado",
        storage_free_label: "libre",
        key_title: "Clave de Cifrado",
        key_valid: "VÁLIDA",
        key_missing: "FALTA",
        key_searching: "Buscando...",
        key_description: "Se requiere el archivo key_retail.bin (160 bytes) en la raíz para activar la base de datos interna.",
        btn_upload_key: "Subir Llave",
        btn_auto_key: "Auto-llave",
        sidebar_queue: "Cola de Subida",
        queue_empty: "No hay archivos en cola. Arrastra archivos/carpetas aquí.",
        btn_queue_start: "Iniciar",
        btn_queue_cancel: "Cancelar",
        btn_queue_cancel_title: "Cancelar y detener subida",
        btn_queue_clear_title: "Limpiar cola",
        queue_status_pending: "Pendiente",
        queue_status_uploading: "Subiendo...",
        queue_status_done: "Completado",
        queue_status_error: "Error",
        queue_status_skipped: "Ignorado",
        queue_finished: "Cola de transferencia finalizada.",
        queue_cancelled: "Subida cancelada por el usuario.",
        
        view_folders: "📁 Vista Carpetas",
        view_gallery: "🎨 Galería de Amiibos",
        sort_name_asc: "Nombre (A → Z)",
        sort_name_desc: "Nombre (Z → A)",
        sort_size_asc: "Tamaño (Menor primero)",
        sort_size_desc: "Tamaño (Mayor primero)",
        btn_toggle_grid: "Vista Cuadrícula",
        btn_toggle_list: "Vista Lista",
        btn_toggle_view_title: "Cambiar vista",
        btn_new_folder: "Nueva Carpeta",
        btn_format: "Borrar Amiibos",
        btn_format_title: "Eliminar todos los Amiibos del dispositivo",
        th_name: "Nombre",
        th_size: "Tamaño",
        th_actions: "Acciones",
        table_connect_hint: "Conecta tu Allmiibo para explorar los archivos del dispositivo",
        table_empty_folder: "Esta carpeta está vacía.",
        btn_upload_files: "Subir Archivos",
        btn_upload_folder: "Subir Carpeta",
        dropzone_title: "Arrastra archivos o carpetas de Amiibos aquí",
        dropzone_sub: "o haz clic para explorar en tu ordenador",
        folder_items_count: "elementos",
        folder_item_singular: "elemento",
        
        search_placeholder: "Buscar Amiibo...",
        cat_all: "Todas las Series",
        cat_all_count: "Todas las Series ({count} Amiibos)",
        cat_all_in: "⚡ Todo {cat} ({count})",
        cat_selected_label: "Seleccionados:",
        btn_select_all: "Seleccionar Todos",
        btn_clear_sel: "Limpiar",
        btn_install_series: "Instalar Serie",
        btn_install_series_title: "Instalar toda la serie seleccionada",
        btn_sync: "Sincronizar",
        btn_sync_title: "Sincronizar catálogo con Internet Archive",
        btn_syncing: "Sincronizando...",
        btn_install_sel: "Instalar Seleccionados",
        btn_install_single: "Instalar",
        btn_reinstall: "Reinstalar",
        amiibo_installed_badge: "Instalado",
        install_skip_installed_label: "Omitir {count} Amiibos ya instalados (Recomendado)",
        install_skip_all_installed_warn: "Todos los Amiibos seleccionados ya están instalados en el dispositivo.",
        toast_install_skipped: "{added} añadidos a la cola ({skipped} omitidos por estar ya instalados).",
        report_title: "Resumen de Transferencia",
        report_success: "Subidos",
        report_failed: "Fallidos",
        report_skipped: "Omitidos",
        report_issues_title: "Detalle de archivos no subidos y motivo:",
        report_success_msg: "✨ ¡Todos los Amiibos se transfirieron correctamente a tu dispositivo!",
        btn_retry_failed: "🔄 Reintentar Fallidos",
        report_reason_404: "Archivo no encontrado en Archive.org",
        report_reason_network: "Error de red o servidor de Archive ocupado",
        report_reason_path: "Ruta excede el límite del Allmiibo (>58 bytes)",
        cat_no_results: "No se encontraron Amiibos con los filtros aplicados.",
        filter_series_label: "Serie:",
        filter_status_label: "Estado:",
        filter_status_all: "Todos",
        filter_status_not_installed: "No Instalados",
        filter_status_installed: "Ya Instalados",
        btn_skip_scan: "Omitir",
        btn_scan_installed: "Escanear Instalados",
        btn_scan_installed_title: "Volver a escanear figuras instaladas en el dispositivo",
        scanning_modal_title: "🔍 Escaneando Allmiibo...",
        scanning_modal_sub: "Verificando figuras ya instaladas",
        scanning_banner_text: "Iniciando verificación de memoria...",
        
        modal_del_prog_title: "Eliminando Amiibos...",
        modal_del_prog_deleting: "Eliminando:",
        modal_del_prog_count: "{count} elementos eliminados...",
        modal_del_prog_warning: "No cierres esta página ni desconectes el dispositivo.",
        del_report_title: "Resumen de Eliminación",
        del_report_amiibos: "Amiibos Eliminados",
        del_report_folders: "Carpetas Eliminadas",
        del_report_protected_msg: "Estructura del sistema protegida: data, fav, save, key_retail.bin y archivos raíz preservados.",
        btn_accept: "Aceptar",
        
        modal_new_folder_title: "Crear Nueva Carpeta",
        modal_new_folder_label: "Nombre de la carpeta:",
        modal_new_folder_placeholder: "p. ej. Zelda",
        modal_rename_title: "Renombrar Elemento",
        modal_rename_label: "Nuevo nombre:",
        modal_delete_title: "¿Eliminar elemento?",
        modal_delete_confirm_file: "¿Estás seguro de que deseas eliminar el archivo {name}?",
        modal_delete_confirm_folder: "¿Estás seguro de que deseas eliminar la carpeta {name} y todo su contenido?",
        modal_warning_title: "Advertencia de Ruta Excedida",
        modal_warning_body: "Los siguientes archivos o carpetas superan el límite de **63 bytes** de longitud de ruta o **47 bytes** de nombre de archivo y serán omitidos o recortados:",
        
        modal_install_title: "Instalar Amiibos Seleccionados",
        modal_install_text_1: "Se instalarán",
        modal_install_text_2: "Amiibos en la siguiente carpeta de tu Allmiibo:",
        modal_install_folder_label: "Carpeta de Destino:",
        modal_install_folder_placeholder: "p. ej. Smash",
        btn_install_confirm: "Confirmar e Instalar",
        
        btn_cancel: "Cancelar",
        btn_create: "Crear",
        btn_rename: "Renombrar",
        btn_delete: "Eliminar",
        btn_understood: "Entendido",
        btn_close: "Cerrar",
        btn_download_install: "Descargar e Instalar",
        
        modal_autokey_title: "Auto-actualización de Llaves",
        modal_autokey_body: "Se descargará el archivo criptográfico oficial key_retail.bin (160 bytes) desde tu bóveda en Internet Archive y se instalará automáticamente en la raíz de tu Allmiibo.",
        modal_autokey_url_label: "URL key_retail.bin (Internet Archive):",
        modal_autokey_progress: "Descargando e instalando llave en el dispositivo...",
        
        modal_dfu_title: "Actualización de Firmware (Modo DFU)",
        modal_dfu_intro: "El firmware se actualiza de forma inalámbrica a través del **Modo DFU (Device Firmware Update)**. Sigue estos sencillos pasos:",
        dfu_step1_title: "Paso 1: Entrar en Modo Actualización (en tu Allmiibo)",
        btn_dfu_reboot: "Reiniciar Allmiibo en modo DFU",
        dfu_trigger_hint: "(Conéctate primero al Allmiibo para poder enviarle el comando de reinicio automático).",
        dfu_step1_alt1: "Alternativamente, en el menú físico de tu Allmiibo, entra a Settings (Ajustes) y selecciona Firmware Update.",
        dfu_step1_alt2: "La pantalla del dispositivo cambiará a 'DFU Update Waiting...'.",
        dfu_step1_alt3: "(Si el dispositivo no enciende o está colgado: mantén pulsado el botón izquierdo/BTN1 al insertar la pila hasta que en la pantalla ponga DFU).",
        dfu_step2_title: "Paso 2: Descargar el Firmware oficial",
        dfu_step2_desc: "Ve al repositorio oficial de solosky en GitHub y descarga el archivo .zip adecuado según tu tipo de pantalla:",
        btn_dfu_download_repo: "Descargar de solosky/pixl.js",
        dfu_screen_lcd: "Si tu Allmiibo tiene Pantalla LCD (fondo gris claro con texto negro), descarga el archivo:",
        dfu_screen_oled: "Si tu Allmiibo tiene Pantalla OLED (fondo negro con texto azul/amarillo/blanco), descarga el archivo:",
        dfu_screen_warning: "⚠️ ¡Advertencia!: Instalar la versión de pantalla incorrecta la dejará en negro (aunque el chip sigue vivo y puedes repetir el proceso de forma ciega para arreglarlo).",
        dfu_step3_title: "Paso 3: Transferir el Firmware (Flashear)",
        dfu_step3_desc: "Una vez que el Allmiibo esté en modo DFU y tengas el archivo .zip descargado en tu PC o móvil:",
        btn_open_web_dfu: "Abrir Instalador Web DFU (Navegador PC)",
        dfu_step3_instructions: "En esa página, pulsa Connect, selecciona tu dispositivo (saldrá como pixl dfu o DfuTarg), selecciona tu archivo .zip y pulsa Update.",
        dfu_mobile_hint: "📱 Si estás usando un móvil, puedes usar la app MTools BLE (iOS) o nRF Connect / nRF Device Firmware Update (Android) para realizar la carga de forma más estable.",
        
        help_title: "Ayuda y Tutorial Allmiibo",
        help_device_intro_title: "Dispositivo Allmiibo / Pixl.js",
        help_device_intro_desc: "Allmiibo es un emulador físico de figuras y tarjetas Amiibo de Nintendo con pantalla OLED/LCD y Bluetooth integrado para tu Nintendo Switch 1 y 2, Wii U o 3DS.",
        help_aliexpress: "🛒 Disponible en AliExpress",
        help_tutorial_title: "Tutorial de Uso Rápido",
        help_step1_title: "1️⃣ Activar Bluetooth en tu Allmiibo:",
        help_step1_desc: "En el menú principal de tu Allmiibo, deslízate hasta la opción BT transmission (Transferencia Bluetooth) y selecciónala para ponerla en ON y permitir la conexión.",
        help_step2_title: "2️⃣ Conectar desde esta web:",
        help_step2_desc: "Pulsa el botón 'Conectar Allmiibo' en el panel izquierdo. Usa Chrome/Edge en PC o Android, o la app gratuita Bluefy si estás en iPhone/iPad.",
        help_step3_title: "3️⃣ Instalar Clave de Cifrado (Auto-llave):",
        help_step3_desc: "Si tu Allmiibo es nuevo o no tiene la clave, pulsa 'Auto-llave' en el panel lateral para instalar key_retail.bin con un solo clic.",
        help_step4_title: "4️⃣ Subir Amiibos desde el Catálogo:",
        help_step4_desc: "Entra a 'Catálogo Amiibos', explora tus figuras o cartas favoritas y pulsa 'Instalar' o 'Instalar Serie'. Se transferirán de forma inalámbrica y se ordenarán automáticamente en subcarpetas.",
        help_step5_title: "5️⃣ Emular en tu Consola:",
        help_step5_desc: "En tu Allmiibo entra al menú Amiibo emulator, elige el Amiibo deseado y acércalo al lector NFC de tu consola Nintendo Switch 1 y 2, Wii U o 3DS.",
        help_sim_title: "🚀 ¿No tienes tu Allmiibo cerca?",
        help_sim_desc: "Puedes iniciar el simulador virtual para probar la interfaz, explorar el catálogo y probar las funciones ahora mismo.",
        help_options_title: "Menú y Opciones del Dispositivo",
        help_opt1_title: "Emulador de Amiibo:",
        help_opt1_desc: "Permite seleccionar y emular un Amiibo individual guardado en el almacenamiento (archivo .bin). El Allmiibo se comportará físicamente ante la consola como esa tarjeta.",
        help_opt2_title: "Base de datos de Amiibo:",
        help_opt2_desc: "Utiliza la base de datos interna y la clave key_retail.bin para generar y emular Amiibos al vuelo sin necesidad de tener el archivo .bin cargado individualmente.",
        help_opt3_title: "AmiiboLink:",
        help_opt3_desc: "Modo de enlace especial compatible con la app móvil AmiiboLink para seleccionar y descargar Amiibos de forma rápida mediante Bluetooth.",
        help_opt4_title: "Emular etiqueta RFID:",
        help_opt4_desc: "Emulación general de etiquetas NFC/RFID estándar para clonación o pruebas más allá de los Amiibos de Nintendo.",
        help_opt5_title: "Bluetooth:",
        help_opt5_desc: "Activa el Bluetooth para enlazar el dispositivo con este Gestor Web o con aplicaciones móviles para actualizar archivos y claves.",
        help_faq_title: "Preguntas Frecuentes (FAQ)",
        help_q1_title: "¿Cómo consigo los últimos Amiibos?",
        help_q1_desc: "Puedes explorar la pestaña Catálogo Amiibos para instalar directamente cualquiera de los 1.070 Amiibos de la bóveda de Internet Archive a tu Allmiibo sin descargas manuales.",
        help_q2_title: "¿Por qué hay tantos Amiibos de Animal Crossing y algunos sin nombre?",
        help_q2_desc: "Animal Crossing cuenta con 400 cartas estándar, las series de Sanrio, Amiibo Festival y las 91 cartas especiales de Happy Home Designer Items (muebles y diseños).",
        help_q3_title: "¿Cómo actualizo la clave key_retail.bin automáticamente?",
        help_q3_desc: "Haz clic en el botón Auto-llave en la barra lateral. Se descargará el archivo oficial de 160 bytes directamente desde Internet Archive y se instalará en la raíz de tu Allmiibo.",
        
        legal_footer_link: "⚖️ Aviso Legal y Fuentes",
        legal_title: "⚖️ Aviso Legal, Descargo de Responsabilidad y Fuentes",
        legal_p1: "Allmiibo Web Manager es un software libre y de código abierto desarrollado exclusivamente con fines educativos, de interoperabilidad de hardware y gestión personal de copias de seguridad.",
        legal_p2: "🛡️ Exención de Alojamiento y Distribución: Este sitio web y sus desarrolladores NO alojan, almacenan, distribuyen ni comercializan ningún archivo binario propietario (.bin), claves criptográficas ni imágenes con derechos de autor en sus propios servidores. La aplicación funciona 100% en el navegador del usuario (lado del cliente) como un gestor de comunicación Bluetooth, y cualquier consulta o descarga de metadatos o archivos se realiza bajo demanda y a solicitud directa del usuario desde repositorios públicos de terceros (AmiiboAPI y Internet Archive).",
        legal_p3: "⚠️ Responsabilidad del Usuario: El usuario asume la total y exclusiva responsabilidad por el uso de este software y el cumplimiento de las leyes de propiedad intelectual y derechos de autor vigentes en su jurisdicción.",
        legal_nintendo: "Nintendo®, Amiibo®, Nintendo Switch®, Nintendo Switch 2®, Wii U®, 3DS® y todos los nombres, personajes, marcas y logotipos asociados son marcas registradas y propiedad intelectual exclusiva de Nintendo Co., Ltd. Este proyecto es una herramienta comunitaria independiente y NO está respaldado, patrocinado, asociado ni afiliado de ninguna manera con Nintendo Co., Ltd. ni sus filiales.",
        
        toast_sync_starting: "Sincronizando catálogo con Internet Archive...",
        toast_sync_success: "¡Catálogo sincronizado! Se encontraron {count} Amiibos en Internet Archive.",
        toast_sync_error: "Error de sincronización: {error}",
        toast_select_series_first: "Por favor, selecciona una serie o subserie específica en el filtro para instalarla completa.",
        toast_no_visible_series: "No hay Amiibos visibles en la serie seleccionada para instalar.",
        toast_dfu_sending: "Enviando comando DFU...",
        toast_dfu_success: "Allmiibo reiniciado en modo actualización (DFU).",
        toast_autokey_success: "¡Clave key_retail.bin instalada con éxito en tu Allmiibo!",
        toast_delete_success: "¡Carpeta /amiibo borrada correctamente! Tu clave key_retail.bin se ha conservado."
    },
    en: {
        sidebar_navigation: "Navigation",
        tab_local: "Explore Device",
        tab_online: "Amiibo Catalogue",
        btn_donate: "Donate",
        btn_donate_footer: "Support / Donate",
        btn_donate_title: "Support the project on Ko-fi",
        footer_developed_by: 'Developed in <svg width="15" height="11" viewBox="0 0 640 480" style="border-radius: 2px; vertical-align: middle; display: inline-block; margin: 0 2px;"><path fill="#0039a6" d="M0 0h213.3v240H0z"/><path fill="#fff" d="M213.3 0H640v240H213.3z"/><path fill="#d52b1e" d="M0 240h640v240H0z"/><path fill="#fff" d="m106.7 54 18.5 56.9h59.9l-48.5 35.2 18.5 56.9-48.4-35.2-48.5 35.2 18.5-56.9-48.5-35.2h59.9z"/></svg> with <span style="color: #ff5e5b;">♥</span> by',
        btn_help: "Help & Tutorial",
        btn_help_title: "Allmiibo Help & Tutorial",
        btn_simulator: "Virtual Simulator",
        btn_connect: "Connect Allmiibo",
        btn_disconnect: "Disconnect",
        sidebar_device: "Device",
        status_disconnected: "Disconnected",
        status_connected: "Connected",
        status_mock: "Connected (Simulator)",
        device_version: "Version:",
        btn_update_fw: "Update",
        badge_update_new: "NEW!",
        badge_update_uptodate: "(Up to date)",
        sidebar_storage: "Storage (LFS)",
        storage_used_label: "used",
        storage_free_label: "free",
        key_title: "Encryption Key",
        key_valid: "VALID",
        key_missing: "MISSING",
        key_searching: "Checking...",
        key_description: "The key_retail.bin file (160 bytes) is required in root to activate the internal database.",
        btn_upload_key: "Upload Key",
        btn_auto_key: "Auto-Key",
        sidebar_queue: "Upload Queue",
        queue_empty: "No files in queue. Drag & drop files or folders here.",
        btn_queue_start: "Start",
        btn_queue_cancel: "Cancel",
        btn_queue_cancel_title: "Cancel and stop upload",
        btn_queue_clear_title: "Clear queue",
        queue_status_pending: "Pending",
        queue_status_uploading: "Uploading...",
        queue_status_done: "Done",
        queue_status_error: "Error",
        queue_status_skipped: "Skipped",
        queue_finished: "Upload queue finished.",
        queue_cancelled: "Upload cancelled by user.",
        
        view_folders: "📁 Folders View",
        view_gallery: "🎨 Amiibo Gallery",
        sort_name_asc: "Name (A → Z)",
        sort_name_desc: "Name (Z → A)",
        sort_size_asc: "Size (Smallest first)",
        sort_size_desc: "Size (Largest first)",
        btn_toggle_grid: "Grid View",
        btn_toggle_list: "List View",
        btn_toggle_view_title: "Toggle view",
        btn_new_folder: "New Folder",
        btn_format: "Delete Amiibos",
        btn_format_title: "Delete all Amiibos from device",
        th_name: "Name",
        th_size: "Size",
        th_actions: "Actions",
        table_connect_hint: "Connect your Allmiibo to explore device storage",
        table_empty_folder: "This folder is empty.",
        btn_upload_files: "Upload Files",
        btn_upload_folder: "Upload Folder",
        dropzone_title: "Drag & drop Amiibo files or folders here",
        dropzone_sub: "or click to browse from your computer",
        folder_items_count: "items",
        folder_item_singular: "item",
        
        search_placeholder: "Search Amiibo...",
        cat_all: "All Series",
        cat_all_count: "All Series ({count} Amiibos)",
        cat_all_in: "⚡ All {cat} ({count})",
        cat_selected_label: "Selected:",
        btn_select_all: "Select All",
        btn_clear_sel: "Clear",
        btn_install_series: "Install Series",
        btn_install_series_title: "Install entire selected series",
        btn_sync: "Sync",
        btn_sync_title: "Sync catalog with Internet Archive",
        btn_syncing: "Syncing...",
        btn_install_sel: "Install Selected",
        btn_install_single: "Install",
        btn_reinstall: "Reinstall",
        amiibo_installed_badge: "Installed",
        install_skip_installed_label: "Skip {count} already installed Amiibos (Recommended)",
        install_skip_all_installed_warn: "All selected Amiibos are already installed on the device.",
        toast_install_skipped: "{added} added to queue ({skipped} skipped as already installed).",
        report_title: "Transfer Summary",
        report_success: "Uploaded",
        report_failed: "Failed",
        report_skipped: "Skipped",
        report_issues_title: "Details of unuploaded files & reasons:",
        report_success_msg: "✨ All Amiibos were successfully transferred to your device!",
        btn_retry_failed: "🔄 Retry Failed",
        report_reason_404: "File not found on Archive.org",
        report_reason_network: "Network error or Archive server busy",
        report_reason_path: "Path exceeds Allmiibo limit (>58 bytes)",
        cat_no_results: "No Amiibos found with the applied filters.",
        filter_series_label: "Series:",
        filter_status_label: "Status:",
        filter_status_all: "All",
        filter_status_not_installed: "Not Installed",
        filter_status_installed: "Already Installed",
        btn_skip_scan: "Skip",
        btn_scan_installed: "Scan Installed",
        btn_scan_installed_title: "Rescan installed figures on device",
        scanning_modal_title: "🔍 Scanning Allmiibo...",
        scanning_modal_sub: "Checking already installed figures",
        scanning_banner_text: "Starting device storage scan...",
        
        modal_del_prog_title: "Deleting Amiibos...",
        modal_del_prog_deleting: "Deleting:",
        modal_del_prog_count: "{count} items deleted...",
        modal_del_prog_warning: "Do not close this page or disconnect your device.",
        del_report_title: "Deletion Summary",
        del_report_amiibos: "Amiibos Deleted",
        del_report_folders: "Folders Deleted",
        del_report_protected_msg: "System structure protected: data, fav, save, key_retail.bin and root files preserved.",
        btn_accept: "Accept",
        
        modal_new_folder_title: "Create New Folder",
        modal_new_folder_label: "Folder name:",
        modal_new_folder_placeholder: "e.g. Zelda",
        modal_rename_title: "Rename Item",
        modal_rename_label: "New name:",
        modal_delete_title: "Delete item?",
        modal_delete_confirm_file: "Are you sure you want to delete file {name}?",
        modal_delete_confirm_folder: "Are you sure you want to delete folder {name} and all its contents?",
        modal_warning_title: "Path Length Warning",
        modal_warning_body: "The following files or folders exceed the hardware limit of **63 bytes** path length or **47 bytes** file name and will be skipped or truncated:",
        
        modal_install_title: "Install Selected Amiibos",
        modal_install_text_1: "Will install",
        modal_install_text_2: "Amiibos into the following folder on your Allmiibo:",
        modal_install_folder_label: "Destination Folder:",
        modal_install_folder_placeholder: "e.g. Smash",
        btn_install_confirm: "Confirm & Install",
        
        btn_cancel: "Cancel",
        btn_create: "Create",
        btn_rename: "Rename",
        btn_delete: "Delete",
        btn_understood: "Understood",
        btn_close: "Close",
        btn_download_install: "Download & Install",
        
        modal_autokey_title: "Key Auto-Update",
        modal_autokey_body: "The official key_retail.bin cryptographic file (160 bytes) will be downloaded from your Internet Archive vault and installed directly to the root of your Allmiibo.",
        modal_autokey_url_label: "key_retail.bin URL (Internet Archive):",
        modal_autokey_progress: "Downloading and installing key to device...",
        
        modal_dfu_title: "Firmware Update (DFU Mode)",
        modal_dfu_intro: "Firmware is updated wirelessly via **Device Firmware Update (DFU) Mode**. Follow these simple steps:",
        dfu_step1_title: "Step 1: Enter Update Mode (on your Allmiibo)",
        btn_dfu_reboot: "Reboot Allmiibo in DFU mode",
        dfu_trigger_hint: "(Connect to your Allmiibo first to send the automatic reboot command).",
        dfu_step1_alt1: "Alternatively, in your Allmiibo physical menu, go to Settings and select Firmware Update.",
        dfu_step1_alt2: "The device screen will change to 'DFU Update Waiting...'.",
        dfu_step1_alt3: "(If device is frozen/unresponsive: hold the left button/BTN1 while inserting battery until screen says DFU).",
        dfu_step2_title: "Step 2: Download Official Firmware",
        dfu_step2_desc: "Go to the official solosky GitHub repository and download the appropriate .zip file for your screen type:",
        btn_dfu_download_repo: "Download from solosky/pixl.js",
        dfu_screen_lcd: "If your Allmiibo has an LCD Screen (light grey background with black text), download:",
        dfu_screen_oled: "If your Allmiibo has an OLED Screen (black background with blue/yellow/white text), download:",
        dfu_screen_warning: "⚠️ Warning!: Flashing the wrong screen version will result in a blank screen (the chip remains functional and can be reflashed blindly).",
        dfu_step3_title: "Step 3: Flash Firmware",
        dfu_step3_desc: "Once the Allmiibo is in DFU mode and you have the .zip file ready on your PC or mobile device:",
        btn_open_web_dfu: "Open Web DFU Flasher (PC Browser)",
        dfu_step3_instructions: "On that page, click Connect, choose your device (listed as pixl dfu or DfuTarg), select your .zip file, and click Update.",
        dfu_mobile_hint: "📱 On mobile, you can use the MTools BLE app (iOS) or nRF Connect / nRF Device Firmware Update (Android) for a stable wireless flash.",
        
        help_title: "Allmiibo Help & Tutorial",
        help_device_intro_title: "Allmiibo / Pixl.js Device",
        help_device_intro_desc: "Allmiibo is a physical Nintendo Amiibo emulator with an OLED/LCD screen and built-in Bluetooth for your Nintendo Switch 1 & 2, Wii U, or 3DS.",
        help_aliexpress: "🛒 Available on AliExpress",
        help_tutorial_title: "Quick Start Tutorial",
        help_step1_title: "1️⃣ Enable Bluetooth on your Allmiibo:",
        help_step1_desc: "On your Allmiibo main menu, scroll down to the BT transmission option and select it to turn it ON to allow connection.",
        help_step2_title: "2️⃣ Connect from this web app:",
        help_step2_desc: "Click 'Conectar Allmiibo' on the left sidebar. Use Chrome/Edge on PC/Android, or the free Bluefy app on iPhone/iPad.",
        help_step3_title: "3️⃣ Install Encryption Key (Auto-Key):",
        help_step3_desc: "If your device is new or missing keys, click 'Auto-llave' on the sidebar to install key_retail.bin with 1-click.",
        help_step4_title: "4️⃣ Flash Amiibos from the Catalogue:",
        help_step4_desc: "Open 'Catálogo Amiibos', pick your favorite figures/cards, and click 'Install' or 'Install Series'. They will be wirelessly saved into clean subfolders.",
        help_step5_title: "5️⃣ Scan on your Console:",
        help_step5_desc: "On your Allmiibo open Amiibo emulator, select the file, and tap it onto your Nintendo Switch 1 & 2, Wii U, or 3DS NFC touchpoint.",
        help_sim_title: "🚀 Don't have your Allmiibo nearby?",
        help_sim_desc: "You can launch the virtual simulator to test the interface, browse the catalog, and try all features right now.",
        help_options_title: "Device Menu & Options",
        help_opt1_title: "Amiibo Emulator:",
        help_opt1_desc: "Select and emulate an individual Amiibo saved in storage (.bin file). The Allmiibo physically acts like that card to the console.",
        help_opt2_title: "Amiibo Database:",
        help_opt2_desc: "Uses the internal database and key_retail.bin to generate and emulate Amiibos on the fly without needing individual .bin files stored.",
        help_opt3_title: "AmiiboLink:",
        help_opt3_desc: "Special pairing mode compatible with the AmiiboLink mobile app to quickly browse and download Amiibos over Bluetooth.",
        help_opt4_title: "Emulate RFID Tag:",
        help_opt4_desc: "General RFID/NFC tag emulation for cloning or testing beyond Nintendo Amiibos.",
        help_opt5_title: "Bluetooth:",
        help_opt5_desc: "Enables Bluetooth to link the device with this Web Manager or mobile apps to transfer files and keys.",
        help_faq_title: "Frequently Asked Questions (FAQ)",
        help_q1_title: "How do I get the latest Amiibos?",
        help_q1_desc: "Browse the Amiibo Catalogue tab to directly install any of the 1,070 Amiibos from the Internet Archive vault to your Allmiibo without manual downloads.",
        help_q2_title: "Why are there so many Animal Crossing Amiibos and some without names?",
        help_q2_desc: "Animal Crossing features 400 standard cards, Sanrio series, Amiibo Festival, and 91 special Happy Home Designer Items (furniture and designs).",
        help_q3_title: "How do I auto-update key_retail.bin?",
        help_q3_desc: "Click the Auto-Key button in the sidebar. The official 160-byte decryption key will be downloaded from Internet Archive and installed to the root of your Allmiibo.",
        
        legal_footer_link: "⚖️ Legal Disclaimer & Sources",
        legal_title: "⚖️ Legal Disclaimer, Fair Use & Sources",
        legal_p1: "Allmiibo Web Manager is a free, open-source software tool developed solely for educational, hardware interoperability, and personal backup management purposes under Fair Use.",
        legal_p2: "🛡️ No Hosting or Distribution Policy: This website and its developers DO NOT host, store, mirror, distribute, or sell any proprietary binary files (.bin), encryption keys, or copyrighted artwork on their own servers. The application operates 100% client-side inside the user's browser as a Web Bluetooth utility. Any metadata, files, or images are queried on-demand at the user's explicit request from public third-party sources (AmiiboAPI and Internet Archive).",
        legal_p3: "⚠️ User Liability: The end-user assumes full and sole responsibility for compliance with applicable intellectual property and copyright laws in their respective jurisdiction.",
        legal_nintendo: "Nintendo®, Amiibo®, Nintendo Switch®, Nintendo Switch 2®, Wii U®, 3DS®, and all related character names, marks, and logos are registered trademarks and property of Nintendo Co., Ltd. This project is strictly an independent community tool and is NOT affiliated with, authorized, maintained, sponsored, or endorsed by Nintendo Co., Ltd. or any of its subsidiaries.",
        
        toast_sync_starting: "Syncing catalog with Internet Archive...",
        toast_sync_success: "Catalog synced! Found {count} Amiibos in Internet Archive.",
        toast_sync_error: "Sync error: {error}",
        toast_select_series_first: "Please select a specific series or subseries in the filter to install it completely.",
        toast_no_visible_series: "No visible Amiibos in the selected series to install.",
        toast_dfu_sending: "Sending DFU command...",
        toast_dfu_success: "Allmiibo rebooted in DFU update mode.",
        toast_autokey_success: "key_retail.bin successfully installed on your Allmiibo!",
        toast_delete_success: "/amiibo folder deleted successfully! Your key_retail.bin was preserved."
    }
};

function t(key, params = {}) {
    const lang = state.lang || "es";
    let text = (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || (TRANSLATIONS["es"] && TRANSLATIONS["es"][key]) || key;
    for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
    }
    return text;
}

function setLanguage(lang) {
    if (!TRANSLATIONS[lang]) lang = "es";
    state.lang = lang;
    localStorage.setItem("allmiibo_lang", lang);
    document.documentElement.lang = lang;
    
    // Update segmented buttons
    const btnEs = document.getElementById("btn-lang-es");
    const btnEn = document.getElementById("btn-lang-en");
    if (btnEs && btnEn) {
        if (lang === "es") {
            btnEs.classList.add("active");
            btnEn.classList.remove("active");
        } else {
            btnEn.classList.add("active");
            btnEs.classList.remove("active");
        }
    }
    
    // Update all static data-i18n elements (with innerHTML support for <strong>/<code> tags)
    document.querySelectorAll("[data-i18n]").forEach(node => {
        const key = node.getAttribute("data-i18n");
        if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key] !== undefined) {
            node.innerHTML = TRANSLATIONS[lang][key];
        }
    });
    
    // Update data-i18n-title
    document.querySelectorAll("[data-i18n-title]").forEach(node => {
        const key = node.getAttribute("data-i18n-title");
        if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key] !== undefined) {
            node.title = TRANSLATIONS[lang][key];
        }
    });
    
    // Update data-i18n-placeholder
    document.querySelectorAll("[data-i18n-placeholder]").forEach(node => {
        const key = node.getAttribute("data-i18n-placeholder");
        if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key] !== undefined) {
            node.placeholder = TRANSLATIONS[lang][key];
        }
    });
    
    // Update sort select options
    if (el.explorerSortSelect && el.explorerSortSelect.options && el.explorerSortSelect.options.length >= 4) {
        el.explorerSortSelect.options[0].text = t("sort_name_asc");
        el.explorerSortSelect.options[1].text = t("sort_name_desc");
        el.explorerSortSelect.options[2].text = t("sort_size_asc");
        el.explorerSortSelect.options[3].text = t("sort_size_desc");
    }
    if (el.toggleViewText) {
        el.toggleViewText.textContent = state.explorerViewMode === "grid" ? t("btn_toggle_list") : t("btn_toggle_grid");
    }
    
    // Re-populate dynamic UI
    if (state.categories && Object.keys(state.categories).length > 0) {
        populateCategoryDropdown();
        renderOnlineCatalogue();
    }
    renderUploadQueue();
    
    if (!state.isConnected) {
        if (el.statusText) el.statusText.textContent = t("status_disconnected");
        if (el.explorerTableBody) {
            el.explorerTableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 32px;">
                        ${t("table_connect_hint")}
                    </td>
                </tr>
            `;
        }
    } else {
        if (el.statusText) el.statusText.textContent = state.isMock ? t("status_mock") : t("status_connected");
        updateStorageBar();
        updateKeyStatus();
        refreshExplorer();
    }
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

// --- Path sanitization helpers ---

const CATEGORY_SHORT = {
    "Animal Crossing Amiibo": "AC",
    "The Legend of Zelda Amiibo": "Zelda",
    "Super Smash Bros Amiibo": "Smash",
    "Mario Sports Superstars Amiibo": "MSports",
    "Monster Hunter Amiibo": "MH",
    "Kirby Amiibo": "Kirby",
    "Street Fighter Amiibo": "SF",
    "Super Mario Amiibo": "Mario",
    "Splatoon Amiibo": "Splatoon",
    "Fire Emblem Amiibo": "FE",
    "Super Nintendo World Power-Up Bands": "SNW",
    "Metroid Amiibo": "Metroid",
    "Yu-Gi-Oh! Amiibo": "Yugioh",
    "Power Pros Amiibo": "PowerPros",
    "Jikkyou Powerful Pro Baseball Amiibo Cards": "Jikkyou",
    "Yoshi’s Wooly World Amiibo": "Yoshi",
    "Shovel Knight Amiibo": "Shovel",
    "Skylanders Amiibo": "Skylanders",
    "My Mario Amiibo": "MyMario",
    "Resident Evil Amiibo": "RE",
    "Xenoblade Chronicles Amiibo": "Xenoblade",
    "Detective Pikachu Amiibo": "Pikachu",
    "Dark Souls Amiibo": "DarkSouls",
    "BoxBoy! Amiibo": "BoxBoy",
    "Chibi-Robo! Amiibo": "Chibi",
    "Diablo Amiibo": "Diablo",
    "Donkey Kong Bananza Amiibo": "DK",
    "Kellogs Amiibo": "Kellogs",
    "Mega Man Amiibo": "MegaMan",
    "Pikmin Amiibo": "Pikmin",
    "Pokkén Tournament Amiibo": "Pokken",
    "Pragmata Amiibo": "Pragmata"
};

function getCleanCategoryFolder(cat) {
    return CATEGORY_SHORT[cat] || cat.replace(/[^a-zA-Z0-9]/g, '').substring(0, 8);
}

function getDestinationFolder(category, subPath) {
    const baseCat = getCleanCategoryFolder(category);
    const sub = cleanSubPath(subPath);
    if (sub) {
        return `${baseCat}_${sub}`;
    }
    return baseCat;
}

function cleanSubPath(sub) {
    if (!sub) return "";
    let clean = sub
        .replace(/Amiibo Cards\/!Series (\d+)/i, 'Series_$1')
        .replace(/Amiibo Cards\/!Sanrio Cards/i, 'Sanrio')
        .replace(/Amiibo Cards\/!Amiibo Festival/i, 'Festival')
        .replace(/Amiibo Cards\/!Welcome Amiibo/i, 'Welcome')
        .replace(/Amiibo Cards\/!Special Edition/i, 'Special')
        .replace(/Amiibo Figures/i, 'Figures')
        .replace(/Happy Home Designer Items/i, 'HHD')
        .replace(/Breath of the Wild/i, 'BotW')
        .replace(/Tears of the Kingdom/i, 'TotK')
        .replace(/Twilight Princess/i, 'TP')
        .replace(/Skyward Sword HD/i, 'Skyward')
        .replace(/Link[’'´`]?s Awakening/i, 'Awakening')
        .replace(/Kirby Air Riders Amiibo/i, 'AirRiders')
        .replace(/Anniversary_?/i, 'Anniversary');
        
    // Flatten any slashes or special chars with single underscore to guarantee single-level folder
    clean = clean.replace(/[\/\\:]+/g, '_')
                 .replace(/[^a-zA-Z0-9_-]/g, '')
                 .replace(/^_+|_+$/g, '')
                 .substring(0, 16);
                 
    return clean;
}

function fitPathToHardwareLimit(remotePath) {
    const parts = remotePath.split('/');
    const file = parts.pop();
    const ext = file.includes('.') ? file.substring(file.lastIndexOf('.')) : '';
    const nameWithoutExt = file.substring(0, file.length - ext.length);
    const parentDir = parts.join('/');
    
    // Strict ASCII sanitization (1 char = 1 byte)
    let cleanName = removeAccents(nameWithoutExt).replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');
    let candidate = `${parentDir}/${cleanName}${ext}`;
    
    // Byte-accurate limit enforcement (max 58 bytes on LittleFS buffer)
    while (utf8ByteLength(candidate) > 58 && cleanName.length > 3) {
        cleanName = cleanName.substring(0, cleanName.length - 1).replace(/_+$/, '');
        candidate = `${parentDir}/${cleanName}${ext}`;
    }
    return candidate;
}

function removeAccents(str) {
    if (!str) return "";
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[’'´`]/g, '')
        .replace(/ñ/g, "n").replace(/Ñ/g, "N");
}

function sanitizeName(name) {
    if (!name) return "";
    // 1. Remove .bin extension and bracket prefixes like [AC], [Zel] but KEEP the number
    let clean = name.replace(/\.bin$/i, '').replace(/^\[[^\]]+\]\s*/, '');
    
    // 2. Remove tildes/accents, special curly quotes and convert parentheses and dashes to spaces
    clean = removeAccents(clean)
        .replace(/[’'´`]/g, '')
    // 3. Clean spaces to underscores
    clean = clean.replace(/\s+/g, '_').replace(/_+/g, '_');
    
    return clean;
}

function normalizeAmiiboMatchKey(str) {
    if (!str) return "";
    return sanitizeName(str)
        .toLowerCase()
        .replace(/^(ac|zel|smash|splat|mario|mh|pkmn|fe|af)[\s_]*/i, '')
        .replace(/^[\d_ -]+/, '')
        .replace(/_+/g, '')
        .trim();
}

function loadInstalledRegistry() {
    try {
        const raw = localStorage.getItem("allmiibo_registry_v2");
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveInstalledRegistry(registry) {
    try {
        localStorage.setItem("allmiibo_registry_v2", JSON.stringify(registry));
    } catch {}
}

function extractCoreTokens(str) {
    if (!str) return [];
    const norm = normalizeString(str)
        .replace(/^\[[^\]]+\]\s*/, '')
        .replace(/^(ac|zel|smash|splat|mario|mh|pkmn|fe|af|cr|bb|kirby)[\s_]*/i, '')
        .replace(/\b(30th|anniversary|edition|series|amiibo|figures?|cards?)\b/gi, ' ')
        .replace(/\b(\w)\s+(\w)\s+(\w)\b/g, '$1$2$3')
        .replace(/\b(\w)\s+(\w)\b/g, '$1$2');
        
    return norm.split(/\s+/).filter(t => t.length >= 1 && !/^\d+$/.test(t));
}

function matchTokensFlexible(catTokens, fileTokens) {
    if (catTokens.length === 0 || fileTokens.length === 0) return false;
    
    // Distinctive matching with prefix tolerance for hardware-truncated filenames
    let matchCount = 0;
    for (const ct of catTokens) {
        const found = fileTokens.some(ft => ft === ct || ft.startsWith(ct) || ct.startsWith(ft));
        if (found) matchCount++;
    }
    
    return (matchCount / catTokens.length) >= 0.6 || (matchCount / fileTokens.length) >= 0.6;
}

function correlateDeviceFileWithCatalogue(fullPath, fileName, folderName) {
    const fileTokens = extractCoreTokens(fileName);
    if (fileTokens.length === 0) return null;
    
    // Search across state.categories for matching catalogue item
    for (const [catName, amiibos] of Object.entries(state.categories)) {
        for (const amiibo of amiibos) {
            const catTokens = extractCoreTokens(amiibo.name);
            if (matchTokensFlexible(catTokens, fileTokens)) {
                state.installedCatalogueMap.set(amiibo.path, fullPath);
                state.installedRegistry[amiibo.name] = { remotePath: fullPath, originalName: amiibo.name, timestamp: Date.now() };
                state.installedRegistry[amiibo.path] = { remotePath: fullPath, originalName: amiibo.name, timestamp: Date.now() };
                return amiibo;
            }
        }
    }
    return null;
}

function isAmiiboInstalled(amiibo, targetRemotePath = "") {
    if (!state.isConnected || !amiibo) {
        return false;
    }
    
    // If current scan has no files or paths, nothing is installed!
    if ((!state.installedPathsSet || state.installedPathsSet.size === 0) &&
        (!state.installedAmiiboSet || state.installedAmiiboSet.size === 0) &&
        (!state.installedCatalogueMap || state.installedCatalogueMap.size === 0)) {
        return false;
    }
    
    // 1. Direct catalogue map check (populated during current live scan)
    if (state.installedCatalogueMap && state.installedCatalogueMap.has(amiibo.path)) {
        return true;
    }
    
    // 2. Direct path match check if targetRemotePath is provided
    if (targetRemotePath && state.installedPathsSet && state.installedPathsSet.has(targetRemotePath.toLowerCase())) {
        return true;
    }
    
    // 3. Normalized key set in current device scan
    if (state.installedAmiiboSet && state.installedAmiiboSet.size > 0) {
        const clean = sanitizeName(amiibo.name);
        const key1 = normalizeAmiiboMatchKey(amiibo.name);
        const key2 = normalizeAmiiboMatchKey(clean);
        const key3 = clean.toLowerCase();
        const key4 = (clean + ".bin").toLowerCase();
        const cleanNoLead = clean.replace(/^[\d_ -]+/, '').toLowerCase();
        
        if (state.installedAmiiboSet.has(key1) || 
            state.installedAmiiboSet.has(key2) || 
            state.installedAmiiboSet.has(key3) || 
            state.installedAmiiboSet.has(key4) ||
            (cleanNoLead && state.installedAmiiboSet.has(cleanNoLead))) {
            return true;
        }
    }
    
    // 4. Flexible core tokens check against installed paths in current device scan
    if (state.installedPathsSet && state.installedPathsSet.size > 0) {
        const catTokens = extractCoreTokens(amiibo.name);
        if (catTokens.length > 0) {
            for (const path of state.installedPathsSet) {
                const pathFile = path.split('/').pop().replace(/\.bin$/i, '');
                const fileTokens = extractCoreTokens(pathFile);
                if (matchTokensFlexible(catTokens, fileTokens)) {
                    state.installedCatalogueMap.set(amiibo.path, path);
                    return true;
                }
            }
        }
    }
    
    return false;
}

let _abortScan = false;
let _isScanningInstalled = false;

async function scanInstalledAmiibos() {
    if (!state.isConnected || !state.client) {
        state.installedAmiiboSet.clear();
        state.installedPathsSet.clear();
        state.existingFoldersSet.clear();
        state.installedCatalogueMap.clear();
        state.installedRegistry = {};
        const banner = document.getElementById("scanning-progress-banner");
        if (banner) banner.style.display = "none";
        renderOnlineCatalogue();
        return;
    }
    if (_isScanningInstalled) return;
    _isScanningInstalled = true;
    _abortScan = false;
    
    // Reset state to ensure fresh scan
    state.installedAmiiboSet.clear();
    state.installedPathsSet.clear();
    state.existingFoldersSet.clear();
    state.installedCatalogueMap.clear();
    state.installedRegistry = {};
    
    const banner = document.getElementById("scanning-progress-banner");
    const progressText = document.getElementById("scanning-progress-text");
    if (banner) banner.style.display = "flex";
    if (progressText) progressText.textContent = t("scanning_banner_text");
    
    try {
        logEvent("Escaneando archivos y carpetas del dispositivo...");
        const found = new Set();
        const foundPaths = new Set();
        const foundFolders = new Set();
        
        // Scan folder queue using BFS to guarantee exhaustive traversal
        const folderQueue = ["E:/", "E:/amiibo"];
        const visited = new Set();
        
        while (folderQueue.length > 0 && !_abortScan) {
            const dirPath = folderQueue.shift();
            const normDir = dirPath.toLowerCase().replace(/\/+$/, '');
            if (visited.has(normDir)) continue;
            visited.add(normDir);
            foundFolders.add(normDir);
            
            const folderDisplayName = dirPath.replace(/^E:\/?/i, '') || "Root";
            if (progressText) {
                progressText.textContent = `🔍 Escaneando: ${folderDisplayName} (${foundPaths.size} Amiibos detectados)...`;
            }
            
            try {
                const res = await state.client.readFolder(dirPath);
                if (res && res.ok && res.data) {
                    for (const item of res.data) {
                        const fullItemPath = joinPaths(dirPath, item.name);
                        const normItemPath = fullItemPath.toLowerCase().replace(/\/+$/, '');
                        
                        if (item.type === "DIR") {
                            foundFolders.add(normItemPath);
                            const lowerName = item.name.toLowerCase();
                            if (lowerName !== "save" && lowerName !== "data" && lowerName !== "fav" && lowerName !== "chameleon" && !visited.has(normItemPath)) {
                                folderQueue.push(fullItemPath);
                            }
                        } else if (item.name.toLowerCase().endsWith(".bin")) {
                            foundPaths.add(fullItemPath.toLowerCase());
                            found.add(item.name.toLowerCase());
                            found.add(item.name.replace(/\.bin$/i, '').toLowerCase());
                            
                            const normKey = normalizeAmiiboMatchKey(item.name);
                            if (normKey) found.add(normKey);
                            
                            // Correlate with catalogue items
                            correlateDeviceFileWithCatalogue(fullItemPath, item.name, dirPath.split("/").pop());
                        }
                    }
                }
            } catch (err) {
                console.warn(`Error scanning folder ${dirPath}:`, err);
            }
        }
        
        state.installedAmiiboSet = found;
        state.installedPathsSet = foundPaths;
        state.existingFoldersSet = foundFolders;
        saveInstalledRegistry(state.installedRegistry);
        
        if (banner) banner.style.display = "none";
        
        if (_abortScan) {
            logEvent("Escaneo omitido por el usuario.");
            showToast("Escaneo omitido. Se guardaron los archivos detectados.");
        } else {
            logEvent(`Escaneo completado: ${foundPaths.size} archivos .bin, ${foundFolders.size} carpetas, ${state.installedCatalogueMap.size} Amiibos del catálogo asociados.`);
            showToast(`✨ Sincronización completada: ${state.installedCatalogueMap.size} Amiibos reconocidos.`);
        }
        
        renderOnlineCatalogue();
    } catch (err) {
        console.warn("Scan installed amiibos error:", err);
        if (banner) banner.style.display = "none";
    } finally {
        _isScanningInstalled = false;
        _abortScan = false;
    }
}

function utf8ByteLength(str) {
    return textEncoder.encode(str).length;
}

function getBaseName(path) {
    const parts = path.split("/").filter(Boolean);
    return parts.length === 0 ? "" : parts[parts.length - 1];
}

function getParentPath(path) {
    const idx = path.lastIndexOf("/");
    return idx <= 2 ? path.slice(0, 3) : path.slice(0, idx);
}

function joinPaths(parent, child) {
    const p = parent.endsWith("/") ? parent : parent + "/";
    const c = child.startsWith("/") ? child.slice(1) : child;
    return p + c;
}

function getBleUnsupportedMessage() {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(navigator.userAgent);
    const currentLang = state.lang || "es";
    
    if (currentLang === "es") {
        if (isIOS) {
            return "📱 En iPhone/iPad, Apple no soporta Web Bluetooth en Safari ni Chrome. Para conectar tu Allmiibo, abre esta web en la app gratuita Bluefy (Web BLE Browser) de la App Store.";
        } else if (isAndroid) {
            return "📱 En Android, utiliza Google Chrome o Microsoft Edge y asegúrate de tener activados tanto el Bluetooth como la Ubicación (GPS).";
        } else {
            return "💻 Web Bluetooth no está disponible en este navegador. Por favor, utiliza Google Chrome, Microsoft Edge, Opera o Brave.";
        }
    } else {
        if (isIOS) {
            return "📱 On iPhone/iPad, Apple does not support Web Bluetooth in Safari or Chrome. To connect your Allmiibo, open this website in the free Bluefy app (Web BLE Browser) from the App Store.";
        } else if (isAndroid) {
            return "📱 On Android, please use Google Chrome or Microsoft Edge and make sure both Bluetooth and Location (GPS) are enabled.";
        } else {
            return "💻 Web Bluetooth is not supported in this browser. Please use Google Chrome, Microsoft Edge, Opera, or Brave.";
        }
    }
}

// ==========================================
// === Pixl BLE Client (Real Device) ======
// ==========================================
class PixlBLEClient {
    constructor(onLog) {
        this.log = onLog;
        this.device = null;
        this.txChar = null;
        this.rxChar = null;
        
        this.queue = Promise.resolve();
        this.pendingCmd = null;
        this.pendingTimer = null;
        
        this.rxParts = [];
        this.rxBytes = 0;
        this.rxSeq = -1;
        this.chunking = false;
        
        this.maxChunkSize = 242; // standard max size for MTU 250
        this.onDisconnect = null;
        
        this._onNotification = this._onNotification.bind(this);
        this._onDisconnect = this._onDisconnect.bind(this);
    }

    async connect() {
        if (!navigator.bluetooth) {
            throw new Error(getBleUnsupportedMessage());
        }
        
        this.log("Buscando dispositivo Allmiibo...");
        const device = await navigator.bluetooth.requestDevice({
            filters: [{ services: [NUS_SERVICE_UUID] }],
            optionalServices: [NUS_SERVICE_UUID]
        });

        this.log("Conectando al servidor GATT...");
        const server = await device.gatt.connect();
        
        device.addEventListener("gattserverdisconnected", this._onDisconnect);
        
        try {
            this.log("Buscando servicio de datos (NUS)...");
            const service = await server.getPrimaryService(NUS_SERVICE_UUID);
            this.txChar = await service.getCharacteristic(NUS_CHAR_TX_UUID);
            this.rxChar = await service.getCharacteristic(NUS_CHAR_RX_UUID);
            this.device = device;
            
            this.log("Activando notificaciones de datos...");
            await this.rxChar.startNotifications();
            this.rxChar.addEventListener("characteristicvaluechanged", this._onNotification);
            
            this.log("Conexión establecida con éxito.");
            
            // Clean state close file just in case
            await this._sendCommand(0x13, Uint8Array.of(0)).catch(() => {});
        } catch (err) {
            device.removeEventListener("gattserverdisconnected", this._onDisconnect);
            if (server.connected) server.disconnect();
            throw err;
        }
    }

    disconnect() {
        if (this.device && this.device.gatt.connected) {
            this.device.gatt.disconnect();
        }
    }

    _onDisconnect() {
        this.log("El dispositivo Bluetooth se ha desconectado.");
        this._resetState();
        if (this.onDisconnect) this.onDisconnect();
    }

    _resetState() {
        clearTimeout(this.pendingTimer);
        if (this.pendingCmd) {
            this.pendingCmd.reject(new Error("Dispositivo desconectado."));
            this.pendingCmd = null;
        }
        this.device = null;
        this.txChar = null;
        this.rxChar = null;
        this.queue = Promise.resolve();
        this.rxParts = [];
        this.rxBytes = 0;
        this.rxSeq = -1;
        this.chunking = false;
    }

    _vfsError(status) {
        const signed = status > 127 ? status - 256 : status;
        return VFS_ERRORS[signed] || `Error desconocido (código ${signed})`;
    }

    // Command transport
    _sendCommand(cmd, payload = new Uint8Array(), timeoutMs = COMMAND_TIMEOUT_MS) {
        const run = () => {
            if (!this.txChar) return Promise.reject(new Error("No conectado."));
            
            return new Promise((resolve, reject) => {
                const pendingRef = { resolve, reject, cmd };
                
                pendingRef.onTimeout = () => {
                    if (this.pendingCmd !== pendingRef) return;
                    this.pendingCmd = null;
                    this.chunking = false;
                    this.rxParts = [];
                    reject(new Error(`El comando 0x${cmd.toString(16)} agotó el tiempo de espera.`));
                };

                pendingRef.armTimer = () => {
                    clearTimeout(this.pendingTimer);
                    this.pendingTimer = setTimeout(pendingRef.onTimeout, timeoutMs);
                };

                this.pendingCmd = pendingRef;
                
                const frame = new Uint8Array(FRAME_HEADER_SIZE + payload.length);
                frame[0] = cmd;
                frame[1] = 0; // status is 0 for requests
                frame[2] = 0; // chunk LE low byte
                frame[3] = 0; // chunk LE high byte
                frame.set(payload, FRAME_HEADER_SIZE);

                this.txChar.writeValue(frame)
                    .then(() => {
                        if (this.pendingCmd === pendingRef) {
                            pendingRef.armTimer();
                        }
                    })
                    .catch(err => {
                        if (this.pendingCmd === pendingRef) this.pendingCmd = null;
                        reject(err);
                    });
            });
        };

        const result = this.queue.then(run);
        this.queue = result.catch(() => {}); // prevent chain poisoning
        return result;
    }

    _onNotification(event) {
        if (!this.pendingCmd) return;
        
        try {
            const dv = event.target.value;
            const incoming = new Uint8Array(dv.buffer.slice(dv.byteOffset, dv.byteOffset + dv.byteLength));
            
            const cmd = incoming[0];
            const status = incoming[1];
            const chunkField = incoming[2] | (incoming[3] << 8);
            const hasMore = (chunkField & 0x8000) !== 0;
            const seq = chunkField & 0x7fff;
            
            if (hasMore) {
                if (!this.chunking) {
                    this.rxParts = [incoming];
                    this.rxBytes = incoming.length;
                    this.rxSeq = 0;
                    this.chunking = true;
                } else {
                    if (seq !== this.rxSeq + 1) {
                        this._failReassembly("Error de secuencia BLE RX.");
                        return;
                    }
                    this.rxParts.push(incoming.slice(FRAME_HEADER_SIZE));
                    this.rxBytes += incoming.length - FRAME_HEADER_SIZE;
                    this.rxSeq = seq;
                }
                if (this.pendingCmd && this.pendingCmd.armTimer) this.pendingCmd.armTimer();
                return;
            }
            
            let frame = incoming;
            if (this.chunking) {
                if (seq !== this.rxSeq + 1) {
                    this._failReassembly("Error de secuencia BLE RX en fragmento final.");
                    return;
                }
                this.rxParts.push(incoming.slice(FRAME_HEADER_SIZE));
                frame = this._concatBytes(...this.rxParts);
                this.rxParts = [];
                this.chunking = false;
                this.rxBytes = 0;
                this.rxSeq = -1;
            }
            
            const response = {
                cmd: frame[0],
                status: frame[1],
                payload: frame.slice(FRAME_HEADER_SIZE)
            };
            
            clearTimeout(this.pendingTimer);
            const p = this.pendingCmd;
            this.pendingCmd = null;
            
            if (response.cmd !== p.cmd) {
                p.reject(new Error(`Respuesta inesperada 0x${response.cmd.toString(16)} para comando 0x${p.cmd.toString(16)}`));
                return;
            }
            
            p.resolve(response);
        } catch (err) {
            this._failReassembly(err.message);
        }
    }

    _failReassembly(msg) {
        this.chunking = false;
        this.rxParts = [];
        this.rxBytes = 0;
        this.rxSeq = -1;
        clearTimeout(this.pendingTimer);
        if (this.pendingCmd) {
            this.pendingCmd.reject(new Error(msg));
            this.pendingCmd = null;
        }
    }

    _concatBytes(...arrays) {
        let totalLen = arrays.reduce((acc, a) => acc + a.length, 0);
        let res = new Uint8Array(totalLen);
        let offset = 0;
        for (let a of arrays) {
            res.set(a, offset);
            offset += a.length;
        }
        return res;
    }

    _encodeString(str) {
        const bytes = textEncoder.encode(str);
        const output = new Uint8Array(2 + bytes.length);
        output[0] = bytes.length & 0xff;
        output[1] = (bytes.length >> 8) & 0xff;
        output.set(bytes, 2);
        return output;
    }

    // --- Device Commands ---

    async getVersion() {
        const r = await this._sendCommand(0x01);
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        
        // Structure: [len_u16][version_str][len_u16][ble_mac_str]
        const len = r.payload[0] | (r.payload[1] << 8);
        const version = textDecoder.decode(r.payload.slice(2, 2 + len));
        const macOffset = 2 + len;
        const macLen = r.payload[macOffset] | (r.payload[macOffset + 1] << 8);
        const bleAddress = textDecoder.decode(r.payload.slice(macOffset + 2, macOffset + 2 + macLen));
        
        return { ok: true, data: { version, bleAddress } };
    }

    async listDrives() {
        const r = await this._sendCommand(0x10);
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        
        const count = r.payload[0];
        const drives = [];
        let offset = 1;
        for (let i = 0; i < count; i++) {
            const status = r.payload[offset++];
            const label = String.fromCharCode(r.payload[offset++]);
            const nameLen = r.payload[offset] | (r.payload[offset + 1] << 8);
            offset += 2;
            const name = textDecoder.decode(r.payload.slice(offset, offset + nameLen));
            offset += nameLen;
            
            const totalBytes = new DataView(r.payload.buffer, r.payload.byteOffset + offset, 4).getUint32(0, true);
            offset += 4;
            const freeBytes = new DataView(r.payload.buffer, r.payload.byteOffset + offset, 4).getUint32(0, true);
            offset += 4;
            
            drives.push({ label, name, totalBytes, freeBytes, status });
        }
        return { ok: true, data: drives };
    }

    async readFolder(path) {
        const r = await this._sendCommand(0x16, this._encodeString(path));
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        
        const entries = [];
        let offset = 0;
        const payload = r.payload;
        
        while (offset < payload.length) {
            if (payload.length - offset < 8) break;
            const nameLen = payload[offset] | (payload[offset + 1] << 8);
            if (payload.length - offset < 2 + nameLen + 6) break;
            offset += 2;
            const name = textDecoder.decode(payload.slice(offset, offset + nameLen));
            offset += nameLen;
            
            const size = new DataView(payload.buffer, payload.byteOffset + offset, 4).getUint32(0, true);
            offset += 4;
            
            const type = payload[offset++] === 1 ? "DIR" : "FILE";
            const metaSize = payload[offset++];
            
            // Skip meta data bytes
            offset += metaSize;
            
            entries.push({ name, size, type });
        }
        
        return { ok: true, data: entries };
    }

    async createFolder(path) {
        const r = await this._sendCommand(0x17, this._encodeString(path));
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true };
    }

    async removePath(path) {
        const r = await this._sendCommand(0x18, this._encodeString(path));
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true };
    }

    async renamePath(oldPath, newPath) {
        const payload = this._concatBytes(this._encodeString(oldPath), this._encodeString(newPath));
        const r = await this._sendCommand(0x19, payload);
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true };
    }

    async formatDrive(label = "E") {
        const payload = Uint8Array.of(label.charCodeAt(0));
        const r = await this._sendCommand(0x11, payload, FORMAT_TIMEOUT_MS);
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true };
    }

    async openFile(path, mode) {
        const modeFlag = mode === "w" ? 0x16 : 0x08; // 0x16 = write/create, 0x08 = read
        const payload = this._concatBytes(this._encodeString(path), Uint8Array.of(modeFlag));
        const r = await this._sendCommand(0x12, payload);
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true, fileId: r.payload[0] };
    }

    async writeFileChunk(fileId, data) {
        const payload = this._concatBytes(Uint8Array.of(fileId), data);
        const r = await this._sendCommand(0x15, payload);
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true };
    }

    async closeFile(fileId) {
        const r = await this._sendCommand(0x13, Uint8Array.of(fileId));
        if (r.status !== 0) return { ok: false, error: this._vfsError(r.status) };
        return { ok: true };
    }

    async enterDfu() {
        try {
            await this._sendCommand(0x02);
            return { ok: true };
        } catch (err) {
            // Dado que el chip se reinicia al instante, es normal que lance un error de desconexión.
            return { ok: true };
        }
    }
}

// ==========================================
// === Developer Mock Client (Simulator) ====
// ==========================================
class DevMockClient {
    constructor(onLog) {
        this.log = onLog;
        this.onDisconnect = null;
        this.connected = false;
        
        // Memory FS structure mapping path to list of entries
        this.fs = {
            "E:/": [
                { name: "amiibo", type: "DIR", size: 0 },
                { name: "save", type: "DIR", size: 0 },
                { name: "config.txt", type: "FILE", size: 45 }
            ],
            "E:/amiibo": [
                { name: "Smash", type: "DIR", size: 0 },
                { name: "Zelda", type: "DIR", size: 0 },
                { name: "Mario.bin", type: "FILE", size: 540 },
                { name: "Link.bin", type: "FILE", size: 540 }
            ],
            "E:/amiibo/Smash": [
                { name: "Luigi.bin", type: "FILE", size: 540 },
                { name: "Fox.bin", type: "FILE", size: 540 }
            ],
            "E:/amiibo/Zelda": [
                { name: "Zelda_TotK.bin", type: "FILE", size: 540 }
            ],
            "E:/save": [
                { name: "backup_01.bin", type: "FILE", size: 1024 }
            ]
        };
        
        this.totalBytes = 8 * 1024 * 1024; // 8MB drive size
    }

    async connect() {
        this.log("Conectando al simulador de Allmiibo...");
        await new Promise(r => setTimeout(r, 800));
        this.connected = true;
        this.log("Simulador conectado. Versión firmware virtual: 2.14.0");
    }

    disconnect() {
        this.connected = false;
        this.log("Simulador desconectado.");
        if (this.onDisconnect) this.onDisconnect();
    }

    async getVersion() {
        return { ok: true, data: { version: "2.14.0-SIMULATOR", bleAddress: "D4:3F:12:8A:CE:99" } };
    }

    async listDrives() {
        // Calculate free bytes based on size of all files in fs
        let used = 0;
        Object.values(this.fs).forEach(folder => {
            folder.forEach(item => {
                if (item.type === "FILE") used += item.size;
            });
        });
        
        const freeBytes = Math.max(0, this.totalBytes - used);
        return {
            ok: true,
            data: [{ label: "E", name: "E:", totalBytes: this.totalBytes, freeBytes, status: 0 }]
        };
    }

    async readFolder(path) {
        await new Promise(r => setTimeout(r, 200));
        const entries = this.fs[path] || [];
        // Sort folder first, then alphabetical
        const sorted = [...entries].sort((a, b) => {
            if (a.type !== b.type) return a.type === "DIR" ? -1 : 1;
            return a.name.localeCompare(b.name);
        });
        return { ok: true, data: sorted };
    }

    async createFolder(path) {
        await new Promise(r => setTimeout(r, 100));
        const parent = getParentPath(path);
        const name = getBaseName(path);
        
        if (!this.fs[parent]) this.fs[parent] = [];
        
        const exists = this.fs[parent].some(e => e.name === name);
        if (exists) return { ok: false, error: "Carpeta ya existe" };
        
        this.fs[parent].push({ name, type: "DIR", size: 0 });
        this.fs[path] = [];
        return { ok: true };
    }

    async removePath(path) {
        await new Promise(r => setTimeout(r, 150));
        const parent = getParentPath(path);
        const name = getBaseName(path);
        
        if (this.fs[parent]) {
            this.fs[parent] = this.fs[parent].filter(e => e.name !== name);
        }
        
        // Remove children if it's a directory
        delete this.fs[path];
        return { ok: true };
    }

    async renamePath(oldPath, newPath) {
        await new Promise(r => setTimeout(r, 150));
        const parentOld = getParentPath(oldPath);
        const nameOld = getBaseName(oldPath);
        const parentNew = getParentPath(newPath);
        const nameNew = getBaseName(newPath);
        
        if (this.fs[parentOld]) {
            const item = this.fs[parentOld].find(e => e.name === nameOld);
            if (item) {
                item.name = nameNew;
                if (item.type === "DIR") {
                    this.fs[newPath] = this.fs[oldPath] || [];
                    delete this.fs[oldPath];
                }
            }
        }
        return { ok: true };
    }

    async formatDrive() {
        await new Promise(r => setTimeout(r, 1000));
        this.fs = {
            "E:/": []
        };
        return { ok: true };
    }

    async openFile(path, mode) {
        // Return dummy file handle
        this._currentWritePath = path;
        return { ok: true, fileId: 42 };
    }

    async writeFileChunk(fileId, data) {
        // Do nothing in mock, just simulate
        return { ok: true };
    }

    async closeFile(fileId) {
        // Add written file to filesystem
        if (this._currentWritePath) {
            const parent = getParentPath(this._currentWritePath);
            const name = getBaseName(this._currentWritePath);
            if (!this.fs[parent]) this.fs[parent] = [];
            
            const exists = this.fs[parent].find(e => e.name === name);
            if (exists) {
                exists.size = 540; // mock size
            } else {
                this.fs[parent].push({ name, type: "FILE", size: 540 });
            }
            this._currentWritePath = null;
        }
        return { ok: true };
    }

    // Mock upload high-level
    async uploadFile(path, file, onProgress, abortSignal) {
        const total = file.size;
        let offset = 0;
        const speed = 250; // speed steps
        
        while (offset < total) {
            if (abortSignal && abortSignal.aborted) {
                throw new Error("Carga cancelada.");
            }
            await new Promise(r => setTimeout(r, 60));
            offset = Math.min(offset + speed, total);
            onProgress(offset, total);
        }
        
        // Write to mock fs
        const parent = getParentPath(path);
        const name = getBaseName(path);
        if (!this.fs[parent]) this.fs[parent] = [];
        this.fs[parent] = this.fs[parent].filter(e => e.name !== name);
        this.fs[parent].push({ name, type: "FILE", size: total });
    }

    async enterDfu() {
        this.log("Comando DFU enviado. Reiniciando simulador...");
        this.disconnect();
        return { ok: true };
    }
}

// ==========================================
// === Web App Orchestrator & State ========
// ==========================================

const state = {
    client: null,
    isMock: false,
    isConnected: false,
    currentPath: "E:/",
    selectedItems: new Set(),
    uploadQueue: [],
    categories: {}, // loaded from JSON
    imagesCache: {}, // Cache for AmiiboAPI results
    amiiboApiList: null, // Full list from AmiiboAPI
    selectedCatalogue: new Set(), // Selected Amiibo paths from catalogue
    explorerViewMode: "list", // "list" or "grid" view for local explorer
    explorerSort: "name-asc", // Current sorting criteria for local explorer
    currentEntries: [], // Cached directory contents to allow instant sorting
    explorerTabMode: "folders", // "folders" or "gallery" view type
    scannedAmiibos: [], // Recursively scanned Amiibos for the gallery view
    installedAmiiboSet: new Set(), // Set of normalized names/keys currently installed on device
    installedPathsSet: new Set(), // Set of exact lowercase remote paths on device (e.g. "e:/amiibo/boxboy/qbby.bin")
    existingFoldersSet: new Set(), // Set of exact lowercase directory paths on device (e.g. "e:/amiibo/boxboy")
    installedCatalogueMap: new Map(), // Map of catalogue item path -> device remote path
    installedRegistry: loadInstalledRegistry(), // Persistent association registry
    abortUpload: false, // Flag to cancel running upload queue
    lang: localStorage.getItem("allmiibo_lang") || "es" // Language: "es" or "en"
};

// UI Elements mapping
const el = {
    langSelect: document.getElementById("lang-select"),
    btnConnectBle: document.getElementById("btn-connect-ble"),
    btnConnectMock: document.getElementById("btn-connect-mock"),
    btnDisconnect: document.getElementById("btn-disconnect"),
    statusDot: document.getElementById("status-dot"),
    statusText: document.getElementById("status-text"),
    deviceInfo: document.getElementById("device-info"),
    infoVersion: document.getElementById("info-version"),
    infoMac: document.getElementById("info-mac"),
    storageContainer: document.getElementById("storage-container"),
    storageBar: document.getElementById("storage-bar"),
    storageUsed: document.getElementById("storage-used"),
    storageFree: document.getElementById("storage-free"),
    explorerActions: document.getElementById("explorer-actions"),
    btnNewFolder: document.getElementById("btn-new-folder"),
    btnUploadFiles: document.getElementById("btn-upload-files"),
    btnUploadFolder: document.getElementById("btn-upload-folder"),
    btnFormat: document.getElementById("btn-format"),
    inputFiles: document.getElementById("input-files"),
    inputFolder: document.getElementById("input-folder"),
    fileDropzone: document.getElementById("file-dropzone"),
    explorerBreadcrumb: document.getElementById("explorer-breadcrumb"),
    explorerTableBody: document.getElementById("explorer-table-body"),
    
    // Queue elements
    queueList: document.getElementById("queue-list"),
    queueProgress: document.getElementById("queue-progress"),
    btnQueueStart: document.getElementById("btn-queue-start"),
    btnQueueCancel: document.getElementById("btn-queue-cancel"),
    btnQueueClear: document.getElementById("btn-queue-clear"),
    
    // Online Catalogue Elements
    filterCategory: document.getElementById("filter-category"),
    searchAmiibo: document.getElementById("search-amiibo"),
    amiiboGrid: document.getElementById("amiibo-grid"),
    
    // Catalogue Selection & Installation
    catSelectedCount: document.getElementById("cat-selected-count"),
    btnCatSelectAll: document.getElementById("btn-cat-select-all"),
    btnCatDeselectAll: document.getElementById("btn-cat-deselect-all"),
    btnCatInstall: document.getElementById("btn-cat-install"),
    btnCatInstallSeries: document.getElementById("btn-cat-install-series"),
    btnCatSync: document.getElementById("btn-cat-sync"),
    
    // Modals
    modalFolder: document.getElementById("modal-folder"),
    folderNameInput: document.getElementById("folder-name-input"),
    folderNameError: document.getElementById("folder-name-error"),
    btnFolderCancel: document.getElementById("btn-folder-cancel"),
    btnFolderConfirm: document.getElementById("btn-folder-confirm"),
    
    modalRename: document.getElementById("modal-rename"),
    renameInput: document.getElementById("rename-input"),
    renameError: document.getElementById("rename-error"),
    btnRenameCancel: document.getElementById("btn-rename-cancel"),
    btnRenameConfirm: document.getElementById("btn-rename-confirm"),
    
    modalDelete: document.getElementById("modal-delete"),
    deleteMessage: document.getElementById("delete-message"),
    btnDeleteCancel: document.getElementById("btn-delete-cancel"),
    btnDeleteConfirm: document.getElementById("btn-delete-confirm"),
    
    modalWarning: document.getElementById("modal-warning"),
    warningList: document.getElementById("warning-list"),
    btnWarningClose: document.getElementById("btn-warning-close"),
    
    modalInstall: document.getElementById("modal-install"),
    installFolderInput: document.getElementById("install-folder-input"),
    installFolderError: document.getElementById("install-folder-error"),
    installCountText: document.getElementById("install-count-text"),
    btnInstallCancel: document.getElementById("btn-install-cancel"),
    btnInstallConfirm: document.getElementById("btn-install-confirm"),
    
    updateWarningBadge: document.getElementById("update-warning-badge"),
    btnToggleView: document.getElementById("btn-toggle-view"),
    btnToggleViewIcon: document.getElementById("btn-toggle-view-icon"),
    toggleViewText: document.getElementById("toggle-view-text"),
    explorerTableContainer: document.getElementById("explorer-table-container"),
    explorerGridContainer: document.getElementById("explorer-grid-container"),
    explorerSortSelect: document.getElementById("explorer-sort-select"),
    
    // Key UI
    keyStatusBadge: document.getElementById("key-status-badge"),
    btnUploadKey: document.getElementById("btn-upload-key"),
    btnAutoKey: document.getElementById("btn-auto-key"),
    inputKeyFile: document.getElementById("input-key-file"),
    
    // Auto Key Modal UI
    modalAutoKey: document.getElementById("modal-auto-key"),
    inputKeyUrl: document.getElementById("input-key-url"),
    autoKeyError: document.getElementById("auto-key-error"),
    autoKeyProgress: document.getElementById("auto-key-progress"),
    btnAutoKeyCancel: document.getElementById("btn-auto-key-cancel"),
    btnAutoKeyConfirm: document.getElementById("btn-auto-key-confirm"),
    
    // Help Modal UI
    btnHelp: document.getElementById("btn-help"),
    modalHelp: document.getElementById("modal-help"),
    btnHelpClose: document.getElementById("btn-help-close"),
    
    // DFU Update Modal UI
    btnDfuHelp: document.getElementById("btn-dfu-help"),
    modalDfuUpdate: document.getElementById("modal-dfu-update"),
    btnDfuClose: document.getElementById("btn-dfu-close"),
    btnDfuTrigger: document.getElementById("btn-dfu-trigger"),
    dfuTriggerStatus: document.getElementById("dfu-trigger-status"),
    
    toastContainer: document.getElementById("toast-container")
};

// --- Toast helper ---
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "error" : ""}`;
    
    const icon = document.createElement("span");
    icon.className = "material-symbols-rounded";
    icon.textContent = type === "error" ? "error" : "check_circle";
    
    const text = document.createElement("span");
    text.textContent = message;
    
    toast.appendChild(icon);
    toast.appendChild(text);
    el.toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideIn 0.3s ease-out reverse forwards";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Log printer ---
function logEvent(msg) {
    console.log(`[Allmiibo] ${msg}`);
}

async function ensureSystemFoldersExist() {
    if (!state.isConnected || !state.client) return;
    const systemDirs = [
        "E:/amiibo",
        "E:/amiibo/data",
        "E:/amiibo/fav",
        "E:/amiibo/save"
    ];
    for (const dir of systemDirs) {
        try {
            await state.client.createFolder(dir);
        } catch (e) {
            // Already exists or VFS error - ignore safely
        }
    }
}

async function initDeviceAfterConnection(isMock) {
    try {
        // Reset cache sets on connection for 100% accurate live detection
        state.installedAmiiboSet.clear();
        state.installedPathsSet.clear();
        state.existingFoldersSet.clear();
        state.installedCatalogueMap.clear();
        state.installedRegistry = {};
        
        await updateDeviceInfo();
        await updateStorageBar();
        await ensureSystemFoldersExist(); // Guarantee E:/amiibo/data, E:/amiibo/fav, E:/amiibo/save exist
        await refreshExplorer(); // Immediate file display in < 0.5s!
        scanInstalledAmiibos();  // Background scan with visual banner
    } catch (err) {
        console.warn("Device init error:", err);
    }
}

// --- Connection UI Updates ---
function setConnectionState(connected, isMock = false) {
    state.isConnected = connected;
    state.isMock = isMock;
    
    if (connected) {
        el.btnConnectBle.style.display = "none";
        el.btnConnectMock.style.display = "none";
        el.btnDisconnect.style.display = "inline-flex";
        
        el.statusDot.className = "status-dot connected";
        el.statusText.textContent = isMock ? t("status_mock") : t("status_connected");
        
        el.deviceInfo.hidden = false;
        el.storageContainer.style.display = "flex";
        el.explorerActions.style.display = "flex";
        
        initDeviceAfterConnection(isMock);
    } else {
        el.btnConnectBle.style.display = "inline-flex";
        el.btnConnectMock.style.display = "inline-flex";
        el.btnDisconnect.style.display = "none";
        
        el.statusDot.className = "status-dot";
        el.statusText.textContent = t("status_disconnected");
        
        el.deviceInfo.hidden = true;
        el.storageContainer.style.display = "none";
        el.explorerActions.style.display = "none";
        el.updateWarningBadge.style.display = "none";
        
        el.explorerTableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 32px;">
                    ${t("table_connect_hint")}
                </td>
            </tr>
        `;
        renderBreadcrumb();
        state.installedAmiiboSet.clear();
        renderOnlineCatalogue();
    }
}

async function updateDeviceInfo() {
    try {
        const info = await state.client.getVersion();
        if (info.ok) {
            el.infoVersion.textContent = info.data.version;
            el.infoMac.textContent = info.data.bleAddress;
            checkForFirmwareUpdate(info.data.version);
        }
    } catch (err) {
        logEvent(`Error al obtener info de versión: ${err.message}`);
    }
}

async function updateStorageBar() {
    try {
        const res = await state.client.listDrives();
        if (res.ok && res.data.length > 0) {
            const drive = res.data[0];
            const used = drive.totalBytes - drive.freeBytes;
            const pct = (used / drive.totalBytes) * 100;
            
            el.storageBar.style.width = `${pct}%`;
            el.storageUsed.textContent = `${(used / 1024).toFixed(0)} KB ${t("storage_used_label")}`;
            el.storageFree.textContent = `${(drive.freeBytes / (1024*1024)).toFixed(2)} MB ${t("storage_free_label")}`;
        }
    } catch (err) {
        logEvent(`Error al obtener espacio de almacenamiento: ${err.message}`);
    }
}

// --- Explorer Navigation & Rendering ---
async function checkEncryptionKeyStatus() {
    if (!state.isConnected) return;
    try {
        const res = await state.client.readFolder("E:/");
        if (res.ok) {
            const keyFile = res.data.find(entry => entry.name.toLowerCase() === "key_retail.bin");
            if (keyFile) {
                if (keyFile.size === 160) {
                    el.keyStatusBadge.textContent = t("key_valid");
                    el.keyStatusBadge.style.backgroundColor = "var(--primary-light)";
                    el.keyStatusBadge.style.color = "var(--primary)";
                } else {
                    el.keyStatusBadge.textContent = t("key_missing");
                    el.keyStatusBadge.style.backgroundColor = "#fef3c7";
                    el.keyStatusBadge.style.color = "var(--warning)";
                }
            } else {
                el.keyStatusBadge.textContent = t("key_missing");
                el.keyStatusBadge.style.backgroundColor = "var(--danger-light)";
                el.keyStatusBadge.style.color = "var(--danger)";
            }
        }
    } catch (err) {
        console.error("Error checking key status:", err);
    }
}

async function checkForFirmwareUpdate(currentVersion) {
    if (!currentVersion) return;
    try {
        let latestVersion = "2.16.0";
        try {
            const res = await fetch("https://api.github.com/repos/solosky/pixl.js/releases/latest");
            if (res.ok) {
                const data = await res.json();
                if (data.tag_name) {
                    latestVersion = data.tag_name.replace(/^v/i, '');
                }
            }
        } catch (fetchErr) {
            console.warn("Could not reach GitHub releases API, using fallback latest version:", latestVersion);
        }
        
        const cleanCurrent = currentVersion.replace(/[^\d.]/g, '');
        const cleanLatest = latestVersion.replace(/[^\d.]/g, '');
        
        if (cleanCurrent && cleanLatest) {
            const curParts = cleanCurrent.split(".").map(Number);
            const latParts = cleanLatest.split(".").map(Number);
            let isOlder = false;
            for (let i = 0; i < Math.max(curParts.length, latParts.length); i++) {
                const curVal = curParts[i] || 0;
                const latVal = latParts[i] || 0;
                if (curVal < latVal) {
                    isOlder = true;
                    break;
                } else if (curVal > latVal) {
                    break;
                }
            }
            if (isOlder) {
                el.updateWarningBadge.textContent = `¡v${latestVersion} disponible!`;
                el.updateWarningBadge.style.backgroundColor = "var(--danger-light)";
                el.updateWarningBadge.style.color = "var(--danger)";
                el.updateWarningBadge.style.display = "inline-block";
                el.updateWarningBadge.title = `Tu versión: v${currentVersion} - Última versión disponible: v${latestVersion}. Haz clic para actualizar.`;
            } else {
                el.updateWarningBadge.textContent = `v${currentVersion} (Al día)`;
                el.updateWarningBadge.style.backgroundColor = "var(--primary-light)";
                el.updateWarningBadge.style.color = "var(--primary-hover)";
                el.updateWarningBadge.style.display = "inline-block";
                el.updateWarningBadge.title = `Tu dispositivo está actualizado a la versión más reciente.`;
            }
        } else {
            el.updateWarningBadge.style.display = "none";
        }
    } catch (err) {
        console.error("Error checking firmware update:", err);
    }
}

function getCategoryFromPath(path) {
    const parts = path.split("/").filter(Boolean);
    if (parts.length >= 2) {
        const idx = parts.findIndex(p => p.toLowerCase() === "amiibo");
        if (idx !== -1 && idx + 1 < parts.length) {
            const folderName = parts[idx + 1];
            for (const [key, value] of Object.entries(CATEGORY_MAPPINGS)) {
                if (value.toLowerCase() === folderName.toLowerCase()) return key;
            }
            return folderName;
        }
    }
    return "all";
}

async function refreshExplorer() {
    if (!state.isConnected) return;
    
    if (state.explorerTabMode === "gallery") {
        await refreshGalleryMode();
        return;
    }
    
    if (state.explorerViewMode === "list") {
        el.explorerTableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 32px;">
                    <span class="material-symbols-rounded pulse" style="font-size: 2rem; animation: pulse 1.5s infinite;">progress_activity</span>
                    <div style="margin-top: 8px;">Cargando archivos...</div>
                </td>
            </tr>
        `;
    } else {
        el.explorerGridContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 48px;">
                <span class="material-symbols-rounded pulse" style="font-size: 2.5rem; animation: pulse 1.5s infinite; color: var(--text-muted);">progress_activity</span>
                <div style="margin-top: 12px; font-weight: 600;">Cargando archivos...</div>
            </div>
        `;
    }
    
    try {
        const res = await state.client.readFolder(state.currentPath);
        if (res.ok) {
            state.currentEntries = res.data;
            renderExplorer(res.data);
            renderBreadcrumb();
            if (state.currentPath === "E:/") {
                checkEncryptionKeyStatus();
            }
            // Asynchronously load child counts for directories
            loadFolderChildCounts(res.data);
        } else {
            showToast(`Error al leer carpeta: ${res.error}`, "error");
        }
    } catch (err) {
        showToast(`Error de conexión: ${err.message}`, "error");
    }
}

async function loadFolderChildCounts(entries) {
    const dirs = entries.filter(e => e.type === "DIR");
    for (const dir of dirs) {
        try {
            const childPath = joinPaths(state.currentPath, dir.name);
            const childRes = await state.client.readFolder(childPath);
            if (childRes.ok) {
                dir._childCount = childRes.data.length;
            } else {
                dir._childCount = 0;
            }
        } catch {
            dir._childCount = 0;
        }
    }
    // Re-render to show updated counts (only if we're still on the same path)
    if (state.currentEntries === entries) {
        renderExplorer(entries);
    }
}

function renderBreadcrumb() {
    if (!state.isConnected) {
        el.explorerBreadcrumb.innerHTML = '<span class="breadcrumb-link" data-path="E:/">Root</span>';
        return;
    }
    
    const parts = state.currentPath.split("/").filter(Boolean);
    let pathAcc = "E:/";
    let html = `<span class="breadcrumb-link" data-path="E:/">Root</span>`;
    
    for (let i = 1; i < parts.length; i++) {
        pathAcc = pathAcc + (pathAcc === "E:/" ? "" : "/") + parts[i];
        html += ` <span class="breadcrumb-separator">/</span> <span class="breadcrumb-link" data-path="${pathAcc}">${parts[i]}</span>`;
    }
    el.explorerBreadcrumb.innerHTML = html;
}

function renderExplorer(entries) {
    let sorted = [...entries];
    const sortVal = el.explorerSortSelect.value;
    
    const dirs = sorted.filter(e => e.type === "DIR");
    const files = sorted.filter(e => e.type !== "DIR");
    
    // Sort directories alphabetically (always on top)
    if (sortVal === "name-desc") {
        dirs.sort((a, b) => b.name.localeCompare(a.name, undefined, { sensitivity: 'base', numeric: true }));
    } else {
        dirs.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));
    }
    
    // Sort files based on chosen sort value
    if (sortVal === "name-asc") {
        files.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));
    } else if (sortVal === "name-desc") {
        files.sort((a, b) => b.name.localeCompare(a.name, undefined, { sensitivity: 'base', numeric: true }));
    } else if (sortVal === "size-asc") {
        files.sort((a, b) => a.size - b.size);
    } else if (sortVal === "size-desc") {
        files.sort((a, b) => b.size - a.size);
    }
    
    const finalEntries = [...dirs, ...files];
    
    if (state.explorerViewMode === "list") {
        el.explorerTableContainer.style.display = "block";
        el.explorerGridContainer.style.display = "none";
        renderExplorerTable(finalEntries);
    } else {
        el.explorerTableContainer.style.display = "none";
        el.explorerGridContainer.style.display = "grid";
        renderExplorerGrid(finalEntries);
    }
}

function renderExplorerTable(entries) {
    el.explorerTableBody.innerHTML = "";
    
    if (state.currentPath !== "E:/") {
        const tr = document.createElement("tr");
        tr.style.cursor = "pointer";
        tr.addEventListener("click", () => {
            state.currentPath = getParentPath(state.currentPath);
            refreshExplorer();
        });
        
        tr.innerHTML = `
            <td style="text-align: center;"></td>
            <td>
                <div class="file-row-name-container">
                    <span class="material-symbols-rounded file-icon" style="color: var(--primary);">arrow_back</span>
                    <span style="font-weight: 600;">.. (Subir nivel)</span>
                </div>
            </td>
            <td style="color: var(--text-muted); font-size: 0.85rem;">--</td>
            <td></td>
        `;
        el.explorerTableBody.appendChild(tr);
    }
    
    if (entries.length === 0) {
        const trEmpty = document.createElement("tr");
        trEmpty.innerHTML = `
            <td colspan="4" style="text-align: center; padding: 32px 16px;">
                <div class="table-empty-state">
                    <span class="material-symbols-rounded" style="font-size: 2.5rem; color: var(--text-muted); margin-bottom: 8px;">folder_open</span>
                    <p style="color: var(--text-muted); margin-bottom: 16px;">${t("table_empty_folder")}</p>
                    <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
                        <button type="button" class="btn btn-primary" id="btn-empty-upload-files">
                            <span class="material-symbols-rounded">upload_file</span>
                            <span>${t("btn_upload_files")}</span>
                        </button>
                        <button type="button" class="btn btn-secondary" id="btn-empty-upload-folder">
                            <span class="material-symbols-rounded">drive_folder_upload</span>
                            <span>${t("btn_upload_folder")}</span>
                        </button>
                    </div>
                </div>
            </td>
        `;
        el.explorerTableBody.appendChild(trEmpty);
        
        trEmpty.querySelector("#btn-empty-upload-files")?.addEventListener("click", () => el.inputFiles.click());
        trEmpty.querySelector("#btn-empty-upload-folder")?.addEventListener("click", () => el.inputFolder.click());
        return;
    }
    
    entries.forEach(e => {
        const tr = document.createElement("tr");
        if (state.selectedItems.has(e.name)) {
            tr.classList.add("selected");
        }
        
        const tdCheck = document.createElement("td");
        tdCheck.style.textAlign = "center";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = state.selectedItems.has(e.name);
        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                state.selectedItems.add(e.name);
                tr.classList.add("selected");
            } else {
                state.selectedItems.delete(e.name);
                tr.classList.remove("selected");
            }
        });
        tdCheck.appendChild(checkbox);
        
        const tdName = document.createElement("td");
        tdName.style.cursor = e.type === "DIR" ? "pointer" : "default";
        
        const nameContainer = document.createElement("div");
        nameContainer.className = "file-row-name-container";
        
        const icon = document.createElement("span");
        icon.className = "material-symbols-rounded file-icon";
        icon.textContent = e.type === "DIR" ? "folder" : "description";
        if (e.type === "DIR") icon.style.color = "#3b82f6";
        
        const label = document.createElement("span");
        label.textContent = e.name;
        
        nameContainer.appendChild(icon);
        nameContainer.appendChild(label);
        tdName.appendChild(nameContainer);
        
        if (e.type === "DIR") {
            tdName.addEventListener("click", () => {
                state.currentPath = joinPaths(state.currentPath, e.name);
                refreshExplorer();
            });
        }
        
        const tdSize = document.createElement("td");
        if (e.type === "DIR") {
            tdSize.textContent = e._childCount != null ? `${e._childCount} ${e._childCount === 1 ? t('folder_item_singular') : t('folder_items_count')}` : "...";
            tdSize.style.color = "var(--text-muted)";
            tdSize.style.fontSize = "0.8rem";
        } else {
            tdSize.textContent = e.size >= 1024 ? `${(e.size / 1024).toFixed(1)} KB` : `${e.size} B`;
        }
        
        const isProtected = isSystemProtectedPath(joinPaths(state.currentPath, e.name));
        
        const tdActions = document.createElement("td");
        const actionsContainer = document.createElement("div");
        actionsContainer.className = "file-actions";
        
        const btnRename = document.createElement("button");
        btnRename.className = "action-icon-btn";
        btnRename.innerHTML = `<span class="material-symbols-rounded">edit</span>`;
        btnRename.title = isProtected ? "Elemento del sistema (Protegido)" : "Renombrar";
        if (isProtected) {
            btnRename.style.opacity = "0.25";
            btnRename.style.cursor = "not-allowed";
        } else {
            btnRename.addEventListener("click", (evt) => {
                evt.stopPropagation();
                openRenameModal(e.name);
            });
        }
        
        const btnDelete = document.createElement("button");
        btnDelete.className = "action-icon-btn delete";
        btnDelete.innerHTML = `<span class="material-symbols-rounded">delete</span>`;
        btnDelete.title = isProtected ? "Elemento del sistema (Protegido)" : "Eliminar";
        if (isProtected) {
            btnDelete.style.opacity = "0.25";
            btnDelete.style.cursor = "not-allowed";
        } else {
            btnDelete.addEventListener("click", (evt) => {
                evt.stopPropagation();
                openDeleteModal(e.name);
            });
        }
        
        actionsContainer.appendChild(btnRename);
        actionsContainer.appendChild(btnDelete);
        tdActions.appendChild(actionsContainer);
        
        tr.appendChild(tdCheck);
        tr.appendChild(tdName);
        tr.appendChild(tdSize);
        tr.appendChild(tdActions);
        
        el.explorerTableBody.appendChild(tr);
    });
}

function renderExplorerGrid(entries) {
    el.explorerGridContainer.innerHTML = "";
    
    if (entries.length === 0 && state.currentPath === "E:/") {
        el.explorerGridContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 48px;">
                Esta carpeta está vacía.
            </div>
        `;
        return;
    }
    
    if (state.currentPath !== "E:/") {
        const card = document.createElement("div");
        card.className = "amiibo-card";
        card.style.justifyContent = "center";
        card.style.minHeight = "200px";
        
        const imgWrap = document.createElement("div");
        imgWrap.className = "amiibo-img-wrap";
        imgWrap.innerHTML = `<span class="material-symbols-rounded" style="font-size: 4rem; color: var(--text-secondary);">arrow_back</span>`;
        
        const info = document.createElement("div");
        info.className = "amiibo-info";
        const nameEl = document.createElement("div");
        nameEl.className = "amiibo-card-name";
        nameEl.textContent = ".. Subir Nivel";
        info.appendChild(nameEl);
        
        card.appendChild(imgWrap);
        card.appendChild(info);
        
        card.addEventListener("click", () => {
            state.currentPath = getParentPath(state.currentPath);
            refreshExplorer();
        });
        el.explorerGridContainer.appendChild(card);
    }
    
    if (entries.length === 0 && state.currentPath !== "E:/") return;
    
    const category = getCategoryFromPath(state.currentPath);
    
    entries.forEach(e => {
        const card = document.createElement("div");
        card.className = "amiibo-card";
        if (state.selectedItems.has(e.name)) {
            card.classList.add("selected");
        }
        
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "amiibo-card-checkbox";
        checkbox.checked = state.selectedItems.has(e.name);
        checkbox.addEventListener("change", (evt) => {
            evt.stopPropagation();
            if (checkbox.checked) {
                state.selectedItems.add(e.name);
                card.classList.add("selected");
            } else {
                state.selectedItems.delete(e.name);
                card.classList.remove("selected");
            }
        });
        card.appendChild(checkbox);
        
        card.addEventListener("click", (evt) => {
            if (evt.target.closest("button") || evt.target.closest("input[type='checkbox']")) return;
            evt.preventDefault();
            
            if (e.type === "DIR") {
                state.currentPath = joinPaths(state.currentPath, e.name);
                refreshExplorer();
            } else {
                const isSelected = state.selectedItems.has(e.name);
                if (isSelected) {
                    state.selectedItems.delete(e.name);
                    card.classList.remove("selected");
                    checkbox.checked = false;
                } else {
                    state.selectedItems.add(e.name);
                    card.classList.add("selected");
                    checkbox.checked = true;
                }
            }
        });
        
        const imgWrap = document.createElement("div");
        imgWrap.className = "amiibo-img-wrap";
        
        if (e.type === "DIR") {
            imgWrap.innerHTML = `<span class="material-symbols-rounded" style="font-size: 4.5rem; color: #3b82f6;">folder</span>`;
        } else {
            const img = document.createElement("img");
            img.className = "amiibo-img";
            img.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'><path fill='%2394a3b8' d='M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z'/></svg>";
            img.style.opacity = "0.3";
            imgWrap.appendChild(img);
        }
        
        const info = document.createElement("div");
        info.className = "amiibo-info";
        
        const nameEl = document.createElement("div");
        nameEl.className = "amiibo-card-name";
        nameEl.textContent = e.type === "DIR" ? e.name : e.name.replace(/\.bin$|\.nfc$/i, '');
        nameEl.title = e.name;
        
        const subtitleEl = document.createElement("div");
        subtitleEl.className = "amiibo-card-series";
        if (e.type === "DIR") {
            subtitleEl.textContent = e._childCount != null ? `Carpeta (${e._childCount} elem.)` : "Carpeta";
        } else {
            subtitleEl.textContent = `Archivo (${e.size >= 1024 ? (e.size / 1024).toFixed(1) + ' KB' : e.size + ' B'})`;  
        }
        
        info.appendChild(nameEl);
        info.appendChild(subtitleEl);
        
        const actionsDiv = document.createElement("div");
        actionsDiv.style.display = "flex";
        actionsDiv.style.width = "100%";
        actionsDiv.style.justifyContent = "center";
        actionsDiv.style.gap = "8px";
        actionsDiv.style.marginTop = "8px";
        
        const btnRename = document.createElement("button");
        btnRename.className = "btn btn-secondary";
        btnRename.style.padding = "4px 8px";
        btnRename.style.fontSize = "0.8rem";
        btnRename.innerHTML = `<span class="material-symbols-rounded" style="font-size: 1rem;">edit</span>`;
        btnRename.title = "Renombrar";
        btnRename.addEventListener("click", (evt) => {
            evt.stopPropagation();
            openRenameModal(e.name);
        });
        
        const btnDelete = document.createElement("button");
        btnDelete.className = "btn btn-secondary";
        btnDelete.style.padding = "4px 8px";
        btnDelete.style.fontSize = "0.8rem";
        btnDelete.innerHTML = `<span class="material-symbols-rounded" style="font-size: 1rem; color: var(--danger);">delete</span>`;
        btnDelete.title = "Eliminar";
        btnDelete.addEventListener("click", (evt) => {
            evt.stopPropagation();
            openDeleteModal(e.name);
        });
        
        actionsDiv.appendChild(btnRename);
        actionsDiv.appendChild(btnDelete);
        
        card.appendChild(imgWrap);
        card.appendChild(info);
        card.appendChild(actionsDiv);
        
        el.explorerGridContainer.appendChild(card);
        
        if (e.type !== "DIR") {
            const cleanName = e.name.replace(/\.bin$|\.nfc$/i, '');
            fetchAmiiboImageAndDetails(cleanName, category, card);
        }
    });
}

// --- Folder & File selection upload queue ---

function collectFoldersFromPath(relPath, set) {
    const parts = relPath.split("/").filter(Boolean);
    for (let i = 1; i < parts.length; i++) {
        set.add(parts.slice(0, i).join("/"));
    }
}

async function handleFilesSelected(fileList) {
    const collected = {
        folders: new Set(),
        files: []
    };
    
    let ignoredCount = 0;
    for (const f of fileList) {
        if (!f.name.toLowerCase().endsWith(".bin")) {
            ignoredCount++;
            continue;
        }
        const relPath = f.webkitRelativePath || f.name;
        collected.files.push({
            relativePath: relPath,
            file: f
        });
        if (f.webkitRelativePath) {
            collectFoldersFromPath(relPath, collected.folders);
        }
    }
    
    if (ignoredCount > 0) {
        showToast(`Se ignoraron ${ignoredCount} archivo(s) no compatibles (solo se admiten archivos .bin).`, "error");
    }
    if (collected.files.length === 0) return;
    
    planUpload(collected.folders, collected.files);
}

// Traverse dropped folders recursively
async function collectFromDataTransfer(dataTransfer) {
    const folders = new Set();
    const files = [];
    
    const entries = Array.from(dataTransfer.items)
        .filter(item => item.kind === "file")
        .map(item => item.webkitGetAsEntry?.())
        .filter(Boolean);

    function readAllEntries(reader) {
        return new Promise((resolve, reject) => {
            const all = [];
            function next() {
                reader.readEntries((batch) => {
                    if (batch.length === 0) resolve(all);
                    else {
                        all.push(...batch);
                        next();
                    }
                }, reject);
            }
            next();
        });
    }

    function fileFromEntry(entry) {
        return new Promise((resolve, reject) => entry.file(resolve, reject));
    }

    async function walk(entry, prefix) {
        if (entry.isDirectory) {
            if (prefix) folders.add(prefix);
            const children = await readAllEntries(entry.createReader());
            await Promise.all(
                children.map(child => walk(child, prefix ? `${prefix}/${child.name}` : child.name))
            );
        } else {
            const f = await fileFromEntry(entry);
            if (f.name.toLowerCase().endsWith(".bin")) {
                files.push({ relativePath: prefix || f.name, file: f });
                if (prefix) collectFoldersFromPath(prefix, folders);
            }
        }
    }

    for (const entry of entries) {
        await walk(entry, entry.name);
    }

    return { folders, files };
}

function planUpload(folders, files) {
    const base = state.currentPath;
    const sortedFolders = [...folders].sort((a, b) => {
        const d = a.split("/").length - b.split("/").length;
        return d !== 0 ? d : a.localeCompare(b);
    });
    
    const plan = [];
    const warnings = [];
    
    // 1. Plan folder creation
    sortedFolders.forEach(rel => {
        // Apply folder sanitization (e.g. Zelda, Smash)
        const parts = rel.split("/");
        const category = parts[0];
        const shortCategory = getCleanCategoryFolder(category);
        
        let pathParts = [shortCategory];
        for(let i=1; i<parts.length; i++) {
            pathParts.push(sanitizeName(parts[i]));
        }
        
        const sanitizedRel = pathParts.join("/");
        const remote = joinPaths(base, sanitizedRel);
        
        let error = null;
        const byteLen = utf8ByteLength(remote);
        if (byteLen > MAX_FOLDER_PATH_BYTES) {
            error = `Ruta de carpeta excede los ${MAX_FOLDER_PATH_BYTES} bytes (${byteLen} bytes)`;
        }
        
        if (error) {
            warnings.push({ path: rel, error });
            plan.push({ kind: "folder", localPath: rel, remotePath: remote, status: "skipped", reason: error });
        } else {
            plan.push({ kind: "folder", localPath: rel, remotePath: remote, status: "pending" });
        }
    });
    
    // 2. Plan file uploads
    files.forEach(entry => {
        // Apply path sanitization to files too
        const parts = entry.relativePath.split("/");
        const category = parts[0];
        let sanitizedRel = "";
        
        if (parts.length > 1) {
            const shortCategory = getCleanCategoryFolder(category);
            let pathParts = [shortCategory];
            for (let i = 1; i < parts.length - 1; i++) {
                pathParts.push(sanitizeName(parts[i]));
            }
            const cleanFilename = sanitizeName(parts[parts.length - 1]);
            pathParts.push(cleanFilename + (cleanFilename.toLowerCase().endsWith(".bin") ? "" : ".bin"));
            sanitizedRel = pathParts.join("/");
        } else {
            // Loose files outside folders
            const cleanFilename = sanitizeName(entry.relativePath);
            sanitizedRel = cleanFilename + (cleanFilename.toLowerCase().endsWith(".bin") ? "" : ".bin");
        }
        
        const remote = joinPaths(base, sanitizedRel);
        
        let error = null;
        const totalByteLen = utf8ByteLength(remote);
        const nameByteLen = utf8ByteLength(getBaseName(remote));
        
        if (totalByteLen > MAX_FILE_PATH_BYTES) {
            error = `Ruta excede los ${MAX_FILE_PATH_BYTES} bytes (${totalByteLen} bytes)`;
        } else if (nameByteLen > MAX_FILE_NAME_BYTES) {
            error = `Nombre de archivo excede los ${MAX_FILE_NAME_BYTES} bytes (${nameByteLen} bytes)`;
        }
        
        if (error) {
            warnings.push({ path: entry.relativePath, error });
            plan.push({ kind: "file", localPath: entry.relativePath, remotePath: remote, file: entry.file, status: "skipped", reason: error });
        } else {
            plan.push({ kind: "file", localPath: entry.relativePath, remotePath: remote, file: entry.file, status: "pending" });
        }
    });
    
    state.uploadQueue = plan;
    renderUploadQueue();
    
    if (warnings.length > 0) {
        showWarningModal(warnings);
    }
}

function renderUploadQueue() {
    if (state.uploadQueue.length === 0) {
        el.queueList.innerHTML = `<div class="queue-empty-msg" id="queue-empty-msg">${t("queue_empty")}</div>`;
        el.btnQueueStart.disabled = true;
        el.btnQueueClear.disabled = true;
        el.queueProgress.hidden = true;
        return;
    }
    
    el.btnQueueClear.disabled = false;
    // Enable start only if there are pending items
    const hasPending = state.uploadQueue.some(item => item.status === "pending");
    el.btnQueueStart.disabled = !state.isConnected || !hasPending;
    
    el.queueList.innerHTML = "";
    state.uploadQueue.forEach(item => {
        const div = document.createElement("div");
        div.className = "queue-item";
        
        const spanName = document.createElement("span");
        spanName.className = "queue-item-name";
        spanName.textContent = `${item.kind === "folder" ? "[Carpeta] " : ""}${item.localPath}`;
        spanName.title = `Destino: ${item.remotePath}`;
        
        const spanStatus = document.createElement("span");
        spanStatus.className = `queue-item-status ${item.status}`;
        spanStatus.textContent = t(`queue_status_${item.status}`);
        
        div.appendChild(spanName);
        div.appendChild(spanStatus);
        el.queueList.appendChild(div);
    });
}

async function runQueueUpload() {
    if (state.uploadQueue.length === 0 || !state.isConnected) return;
    
    state.abortUpload = false;
    el.btnQueueStart.style.display = "none";
    el.btnQueueCancel.style.display = "flex";
    el.btnQueueCancel.disabled = false;
    el.btnQueueClear.disabled = true;
    el.explorerActions.querySelectorAll("button").forEach(b => b.disabled = true);
    
    el.queueProgress.hidden = false;
    el.queueProgress.textContent = "0%";
    
    const pendingItems = state.uploadQueue.filter(i => i.status === "pending");
    const totalCount = pendingItems.length;
    let completedCount = 0;
    
    for (let item of state.uploadQueue) {
        if (state.abortUpload) {
            logEvent("Subida detenida por el usuario.");
            showToast("Subida cancelada por el usuario.", "error");
            break;
        }
        
        if (item.status !== "pending") continue;
        
        item.status = "uploading";
        renderUploadQueue();
        
        try {
            if (item.kind === "folder") {
                logEvent(`Creando carpeta en dispositivo: ${item.remotePath}`);
                await state.client.createFolder(item.remotePath);
            } else {
                let fileObj = item.file;
                if (item.githubUrl) {
                    const isAwakening = (item.localPath && item.localPath.toLowerCase().includes("awakening")) ||
                                        (item.githubUrl && item.githubUrl.toLowerCase().includes("awakening")) ||
                                        (item.remotePath && item.remotePath.toLowerCase().includes("awakening"));
                    
                    if (isAwakening) {
                        logEvent(`Instalando binario directo para: ${item.localPath}`);
                        const b64 = FALLBACK_BINS["Link (Link’s Awakening)"];
                        const byteChars = atob(b64);
                        const byteNums = new Uint8Array(byteChars.length);
                        for (let i = 0; i < byteChars.length; i++) {
                            byteNums[i] = byteChars.charCodeAt(i);
                        }
                        fileObj = new Blob([byteNums], { type: "application/octet-stream" });
                    } else {
                        logEvent(`Descargando binario desde: ${item.githubUrl}`);
                        let fetchErrObj = null;
                        
                        // Attempt 1: Direct fetch
                        try {
                            const response = await fetch(item.githubUrl);
                            if (response.ok) {
                                fileObj = await response.blob();
                            } else {
                                fetchErrObj = new Error(`HTTP ${response.status}`);
                            }
                        } catch (e1) {
                            fetchErrObj = e1;
                        }
                        
                        // Attempt 2: Properly encode special characters
                        if (!fileObj) {
                            try {
                                const encodedUrl = encodeURI(decodeURI(item.githubUrl));
                                const response = await fetch(encodedUrl);
                                if (response.ok) {
                                    fileObj = await response.blob();
                                } else {
                                    fetchErrObj = new Error(`HTTP ${response.status}`);
                                }
                            } catch (e2) {
                                fetchErrObj = e2;
                            }
                        }
                        
                        // Attempt 3: Check fallback bins dictionary
                        if (!fileObj) {
                            for (const [key, b64] of Object.entries(FALLBACK_BINS)) {
                                const normKey = normalizeString(key);
                                const normLocal = normalizeString(item.localPath || "");
                                const normUrl = normalizeString(item.githubUrl || "");
                                if (normLocal.includes(normKey) || normKey.includes(normLocal) || (normKey && normUrl.includes(normKey))) {
                                    const byteChars = atob(b64);
                                    const byteNums = new Uint8Array(byteChars.length);
                                    for (let i = 0; i < byteChars.length; i++) {
                                        byteNums[i] = byteChars.charCodeAt(i);
                                    }
                                    fileObj = new Blob([byteNums], { type: "application/octet-stream" });
                                    logEvent(`Usando binario de respaldo para: ${item.localPath}`);
                                    break;
                                }
                            }
                        }
                        
                        if (!fileObj) {
                            let errorMsg = fetchErrObj ? fetchErrObj.message : "Error al descargar";
                            if (errorMsg.includes("404")) errorMsg = t("report_reason_404");
                            else if (errorMsg.includes("503") || errorMsg.includes("Failed to fetch")) errorMsg = t("report_reason_network");
                            throw new Error(errorMsg);
                        }
                    }
                    item.file = fileObj;
                }
                
                // Automatically ensure parent directories exist
                const pathParts = item.remotePath.split("/").slice(0, -1);
                let buildPath = "";
                for (const part of pathParts) {
                    buildPath = buildPath ? `${buildPath}/${part}` : part;
                    if (buildPath && buildPath !== "E:" && buildPath !== "E:/") {
                        try {
                            await state.client.createFolder(buildPath);
                        } catch (e) {}
                    }
                }
                
                if (state.client instanceof DevMockClient) {
                    await state.client.uploadFile(item.remotePath, fileObj, (progress, total) => {
                        const pct = Math.round((progress / total) * 100);
                        el.queueProgress.textContent = `${Math.round(((completedCount + (progress / total)) / totalCount) * 100)}%`;
                    });
                } else {
                    const openRes = await state.client.openFile(item.remotePath, "w");
                    if (!openRes.ok) throw new Error(openRes.error);
                    
                    const fileId = openRes.fileId;
                    try {
                        const totalSize = fileObj.size;
                        let offset = 0;
                        const chunkSize = state.client.maxChunkSize;
                        
                        while (offset < totalSize) {
                            if (state.abortUpload) throw new Error("Cancelado por el usuario");
                            
                            const end = Math.min(offset + chunkSize, totalSize);
                            const chunk = new Uint8Array(await item.file.slice(offset, end).arrayBuffer());
                            
                            const writeRes = await state.client.writeFileChunk(fileId, chunk);
                            if (!writeRes.ok) throw new Error(writeRes.error);
                            
                            offset = end;
                            const filePct = offset / totalSize;
                            el.queueProgress.textContent = `${Math.round(((completedCount + filePct) / totalCount) * 100)}%`;
                        }
                    } finally {
                        await state.client.closeFile(fileId).catch(() => {});
                    }
                }
            }
            item.status = "done";
        } catch (err) {
            item.status = "error";
            item.errorReason = err.message || "Error al escribir en dispositivo";
            showToast(`Error en ${item.localPath}: ${err.message}`, "error");
            logEvent(`Fallo de subida: ${err.message}`);
        }
        
        completedCount++;
        renderUploadQueue();
    }
    
    el.btnQueueStart.style.display = "flex";
    el.btnQueueCancel.style.display = "none";
    el.btnQueueClear.disabled = false;
    el.explorerActions.querySelectorAll("button").forEach(b => b.disabled = false);
    
    if (!state.abortUpload) {
        el.queueProgress.textContent = "100%";
        showToast("Cola de transferencia finalizada.");
        showUploadReportModal();
    }
    
    state.abortUpload = false;
    updateStorageBar();
    refreshExplorer();
    scanInstalledAmiibos();
}

function showUploadReportModal() {
    const successItems = state.uploadQueue.filter(i => i.status === "done");
    const errorItems = state.uploadQueue.filter(i => i.status === "error");
    const skippedItems = state.uploadQueue.filter(i => i.status === "skipped");
    
    document.getElementById("report-success-count").textContent = successItems.length;
    document.getElementById("report-error-count").textContent = errorItems.length;
    document.getElementById("report-skipped-count").textContent = skippedItems.length;
    
    const errorSection = document.getElementById("report-error-section");
    const errorList = document.getElementById("report-error-list");
    const successMsg = document.getElementById("report-success-msg");
    const btnRetry = document.getElementById("btn-report-retry");
    
    if (errorItems.length > 0 || skippedItems.length > 0) {
        if (successMsg) successMsg.style.display = "none";
        if (errorSection) errorSection.style.display = "block";
        if (errorList) {
            errorList.innerHTML = "";
            
            // Show failed items
            errorItems.forEach(item => {
                const row = document.createElement("div");
                row.style.display = "flex";
                row.style.flexDirection = "column";
                row.style.padding = "6px 8px";
                row.style.background = "rgba(239, 68, 68, 0.08)";
                row.style.borderLeft = "3px solid #ef4444";
                row.style.borderRadius = "4px";
                row.style.gap = "2px";
                
                const reason = item.errorReason || "Error al escribir en dispositivo";
                row.innerHTML = `
                    <div style="font-weight: 600; color: var(--text-primary); display: flex; align-items: center; justify-content: space-between;">
                        <span>${item.localPath}</span>
                        <span style="font-size: 0.7rem; background: rgba(239, 68, 68, 0.2); color: #f87171; padding: 2px 6px; border-radius: 4px;">Fallido</span>
                    </div>
                    <div style="color: #fca5a5; font-size: 0.75rem;">Motivo: ${reason}</div>
                `;
                errorList.appendChild(row);
            });
            
            // Show skipped items
            skippedItems.forEach(item => {
                const row = document.createElement("div");
                row.style.display = "flex";
                row.style.flexDirection = "column";
                row.style.padding = "6px 8px";
                row.style.background = "rgba(245, 158, 11, 0.08)";
                row.style.borderLeft = "3px solid #f59e0b";
                row.style.borderRadius = "4px";
                row.style.gap = "2px";
                
                const reason = item.reason || "Omitido por exceder longitud de ruta";
                row.innerHTML = `
                    <div style="font-weight: 600; color: var(--text-primary); display: flex; align-items: center; justify-content: space-between;">
                        <span>${item.localPath}</span>
                        <span style="font-size: 0.7rem; background: rgba(245, 158, 11, 0.2); color: #fbbf24; padding: 2px 6px; border-radius: 4px;">Omitido</span>
                    </div>
                    <div style="color: #fde68a; font-size: 0.75rem;">Motivo: ${reason}</div>
                `;
                errorList.appendChild(row);
            });
        }
        
        if (btnRetry) {
            btnRetry.style.display = errorItems.length > 0 ? "inline-flex" : "none";
        }
    } else {
        if (errorSection) errorSection.style.display = "none";
        if (successMsg) successMsg.style.display = "block";
        if (btnRetry) btnRetry.style.display = "none";
    }
    
    // Automatically clear completed items from the upload queue in sidebar
    if (errorItems.length === 0) {
        state.uploadQueue = [];
        renderUploadQueue();
    } else {
        // Keep only failed items in queue so sidebar is clean
        state.uploadQueue = errorItems;
        renderUploadQueue();
    }
    
    document.getElementById("modal-upload-report")?.classList.add("active");
}

document.getElementById("btn-report-retry")?.addEventListener("click", () => {
    document.getElementById("modal-upload-report")?.classList.remove("active");
    state.uploadQueue.forEach(item => {
        if (item.status === "error") {
            item.status = "pending";
            delete item.errorReason;
        }
    });
    renderUploadQueue();
    runQueueUpload();
});

document.getElementById("btn-report-close")?.addEventListener("click", () => {
    document.getElementById("modal-upload-report")?.classList.remove("active");
    state.uploadQueue = [];
    renderUploadQueue();
});

// --- Online Database Logic ---

async function initOnlineCatalogue() {
    try {
        let loaded = false;
        const cachedDb = localStorage.getItem("cached_amiibo_db_v4");
        if (cachedDb) {
            try {
                const parsedCache = JSON.parse(cachedDb);
                let count = 0;
                Object.values(parsedCache).forEach(arr => count += arr.length);
                if (count >= 500) {
                    state.categories = parsedCache;
                    loaded = true;
                }
            } catch(e) {}
        }
        
        // Fetch full AmiiboAPI list FIRST for instantaneous image matching
        try {
            const apiRes = await fetch("https://www.amiiboapi.org/api/amiibo/");
            if (apiRes.ok) {
                const apiJson = await apiRes.json();
                if (apiJson && apiJson.amiibo) {
                    state.amiiboApiList = apiJson.amiibo;
                }
            }
        } catch (apiErr) {
            console.warn("AmiiboAPI offline:", apiErr.message);
        }
        
        if (loaded) {
            populateCategoryDropdown();
            renderOnlineCatalogue();
        } else {
            await syncCatalogueFromArchive();
        }
    } catch (err) {
        logEvent(`Error al inicializar base de datos: ${err.message}`);
    }
}

function populateCategoryDropdown() {
    let totalCount = 0;
    Object.values(state.categories).forEach(arr => totalCount += arr.length);
    
    el.filterCategory.innerHTML = `<option value="all">${t("cat_all_count", { count: totalCount })}</option>`;
    
    // Sort categories alphabetically
    const sortedCategories = Object.keys(state.categories).sort((a, b) => a.localeCompare(b));
    
    sortedCategories.forEach(cat => {
        const items = state.categories[cat];
        const subpaths = new Set(items.map(a => a.subPath).filter(Boolean));
        
        if (subpaths.size > 0) {
            const optgroup = document.createElement("optgroup");
            optgroup.label = `📁 ${cat} (${items.length})`;
            
            const allInCatOpt = document.createElement("option");
            allInCatOpt.value = cat;
            allInCatOpt.textContent = t("cat_all_in", { cat: cat, count: items.length });
            optgroup.appendChild(allInCatOpt);
            
            const sortedSubpaths = Array.from(subpaths).sort((a, b) => a.localeCompare(b));
            sortedSubpaths.forEach(sub => {
                const subCount = items.filter(a => a.subPath === sub).length;
                const cleanSubName = sub.replace(/^Amiibo Cards\/!?/i, '').replace(/^!?/, '');
                const opt = document.createElement("option");
                opt.value = `${cat}::${sub}`;
                opt.textContent = `└─ ${cleanSubName} (${subCount})`;
                optgroup.appendChild(opt);
            });
            
            el.filterCategory.appendChild(optgroup);
        } else {
            const opt = document.createElement("option");
            opt.value = cat;
            opt.textContent = `${cat} (${items.length})`;
            el.filterCategory.appendChild(opt);
        }
    });
}

async function syncCatalogueFromArchive() {
    const originalText = el.btnCatSync.innerHTML;
    el.btnCatSync.disabled = true;
    el.btnCatSync.innerHTML = `<span class="material-symbols-rounded pulse" style="font-size: 1.1rem; animation: pulse 1s infinite;">sync</span> Sincronizando...`;
    showToast("Sincronizando catálogo con Internet Archive...");
    
    try {
        const categories = {};
        const sidecarImages = {};
        const res = await fetch("https://archive.org/download/nintendo-amiibo-nfc-vault/Amiibo%20Bin.zip/");
        if (!res.ok) throw new Error("No se pudo conectar con el listado de Archive.org.");
        const html = await res.text();
        
        const re = /href=["']([^"']+)["']/gi;
        let m;
        let fileCount = 0;
        
        while ((m = re.exec(html)) !== null) {
            const href = m[1];
            if (!href) continue;
            const lowerHref = href.toLowerCase();
            const isBin = lowerHref.endsWith(".bin") || lowerHref.endsWith(".nfc");
            const isImg = lowerHref.endsWith(".png") || lowerHref.endsWith(".webp") || lowerHref.endsWith(".jpg") || lowerHref.endsWith(".jpeg");
            if (!isBin && !isImg) continue;
            
            let decoded = decodeURIComponent(href);
            const zipPrefix = "Amiibo Bin.zip/";
            const idx = decoded.indexOf(zipPrefix);
            let relPath = idx !== -1 ? decoded.substring(idx + zipPrefix.length) : decoded;
            
            if (relPath.startsWith("Amiibo Bin/")) {
                relPath = relPath.substring("Amiibo Bin/".length);
            }
            
            const parts = relPath.split("/").filter(Boolean);
            const filename = parts[parts.length - 1];
            if (!filename || filename.startsWith("._") || filename.startsWith(".")) continue;
            
            const downloadUrl = href.startsWith("//") 
                ? "https:" + href 
                : (href.startsWith("http") ? href : "https://archive.org" + href);
                
            if (isImg) {
                const baseRelKey = relPath.substring(0, relPath.lastIndexOf('.')).toLowerCase();
                sidecarImages[baseRelKey] = downloadUrl;
                const bareNameKey = filename.substring(0, filename.lastIndexOf('.')).toLowerCase();
                if (!sidecarImages[bareNameKey]) sidecarImages[bareNameKey] = downloadUrl;
                continue;
            }
            
            const ext = relPath.toLowerCase().endsWith(".nfc") ? "nfc" : "bin";
            let categoryName = "Otros";
            let subPath = "";
            
            if (parts.length >= 2) {
                categoryName = parts[0];
                if (parts.length > 2) {
                    subPath = parts.slice(1, parts.length - 1).join("/");
                }
            }
            
            if (categoryName.toLowerCase() === "images") continue;
            
            if (!categories[categoryName]) {
                categories[categoryName] = [];
            }
            
            const name = filename.substring(0, filename.lastIndexOf('.'));
            
            categories[categoryName].push({
                name: name,
                path: downloadUrl,
                rawRelativePath: relPath,
                subPath: subPath,
                ext: ext
            });
            fileCount++;
        }
        
        if (fileCount === 0) {
            throw new Error("No se encontraron Amiibos válidos (.bin o .nfc) dentro del ZIP en Archive.org.");
        }
        
        // Pair any custom side-by-side images included inside Amiibo Bin.zip
        for (const cat of Object.keys(categories)) {
            categories[cat].forEach(item => {
                const relNoExt = item.rawRelativePath.substring(0, item.rawRelativePath.lastIndexOf('.')).toLowerCase();
                const imgInsideFolder = `images/${relNoExt}`;
                const bareKey = item.name.toLowerCase();
                if (sidecarImages[relNoExt]) {
                    item.customImage = sidecarImages[relNoExt];
                } else if (sidecarImages[imgInsideFolder]) {
                    item.customImage = sidecarImages[imgInsideFolder];
                } else if (sidecarImages[bareKey]) {
                    item.customImage = sidecarImages[bareKey];
                }
            });
            categories[cat].sort((a, b) => a.name.localeCompare(b.name));
        }
        
        state.categories = categories;
        localStorage.setItem("cached_amiibo_db_v4", JSON.stringify(categories));
        localStorage.removeItem("cached_amiibo_db_v3");
        
        populateCategoryDropdown();
        renderOnlineCatalogue();
        showToast(`¡Catálogo sincronizado! Se encontraron ${fileCount} Amiibos en Internet Archive.`);
    } catch (err) {
        logEvent(`Error al sincronizar desde Archive.org: ${err.message}`);
        showToast(`Error de sincronización: ${err.message}`, "error");
    } finally {
        el.btnCatSync.disabled = false;
        el.btnCatSync.innerHTML = originalText;
    }
}

function normalizeString(str) {
    if (!str) return "";
    return str.normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "") // remove accents
              .toLowerCase()
              .replace(/['’´`]/g, '')
              .replace(/\b(\w+)s\b/g, '$1')     // normalize possessives and plurals (links -> link)
              .replace(/[^a-z0-9]/g, ' ')      // replace all non-alphanumeric characters with spaces
              .replace(/\s+/g, ' ')            // collapse multiple spaces
              .trim();
}

function cleanAmiiboNameForSearch(name) {
    let clean = name.replace(/^\[[^\]]+\]\s*[^-\n]*-\s*/, '')
                    .replace(/^\[[^\]]+\]\s*/, '');
    clean = clean.replace(/[()]/g, ' ').trim();
    return clean;
}

function expandAmiiboSearchAliases(str) {
    if (!str) return "";
    return str
        .replace(/\btotk\b/gi, "tears of the kingdom")
        .replace(/\bbotw\b/gi, "breath of the wild")
        .replace(/\bbwd\b/gi, "bandana waddle dee")
        .replace(/\bschadow\b/gi, "shadow");
}

function findAmiiboInList(name, category, subPath = "") {
    if (!state.amiiboApiList) return null;
    
    const hasDreadTag = /\[dread\]/i.test(name) || /metroid dread/i.test(subPath);
    const cleanedName = expandAmiiboSearchAliases(cleanAmiiboNameForSearch(name));
    const normSearch = normalizeString(cleanedName);
    const normSub = normalizeString(expandAmiiboSearchAliases(subPath));
    
    let normCategory = normalizeString(category.replace(/\bAmiibo\b/gi, ""));
    if (normCategory === "super mario") normCategory = "super mario bro";
    if (normCategory === "the legend of zelda" || normCategory === "zelda") normCategory = "legend of zelda";
    
    const searchTokens = Array.from(new Set(normSearch.split(' ').filter(Boolean)));
    if (hasDreadTag && !searchTokens.includes("dread")) {
        searchTokens.push("dread");
    }
    if (/metroid prime 4/i.test(subPath) && normSearch === "samu") {
        searchTokens.push("prime", "4");
    }
    
    let bestMatch = null;
    let highestScore = 0;
    
    for (const item of state.amiiboApiList) {
        const normApi = normalizeString(item.name);
        const normChar = normalizeString(item.character);
        const normSeries = normalizeString(item.amiiboSeries);
        const normGame = normalizeString(item.gameSeries);
        
        const apiTokens = Array.from(new Set(normApi.split(' ').filter(Boolean)));
        const charTokens = Array.from(new Set(normChar.split(' ').filter(Boolean)));
        
        let score = 0;
        
        // 1. Exact match
        if (normSearch === normApi) {
            score += 1200;
        } else if (normSearch.includes(normApi) || normApi.includes(normSearch)) {
            const lenDiff = Math.abs(normSearch.length - normApi.length);
            score += Math.max(0, 500 - lenDiff * 10);
        }
        
        // 2. Character overlap
        const hasCharOverlap = charTokens.some(t => searchTokens.includes(t));
        if (hasCharOverlap) {
            score += 200;
        }
        
        // 3. Category/Series match (prefer exact amiiboSeries over Super Smash Bros. fallback)
        if (normCategory && normCategory === normSeries) {
            score += 450;
        } else if (normCategory && normCategory === normGame) {
            score += 250;
        } else if (normCategory && (normCategory.includes(normSeries) || normSeries.includes(normCategory) ||
                   normCategory.includes(normGame) || normGame.includes(normCategory))) {
            score += 150;
        }
        if (normSub && (normSeries.includes(normSub) || normSub.includes(normSeries) || normApi.includes(normSub))) {
            score += 350;
        }
        
        // 4. Token overlap ratio with distinctive keywords
        let tokenMatches = 0;
        searchTokens.forEach(t => {
            if (apiTokens.includes(t) || charTokens.includes(t)) tokenMatches++;
        });
        
        if (tokenMatches > 0) {
            const matchRatio = tokenMatches / searchTokens.length;
            score += matchRatio * 600;
            if (tokenMatches === searchTokens.length) {
                score += 500;
            }
        }
        
        // 5. Specificity bonus: If search has distinctive subseries term
        const distinctiveKeywords = ['awakening', 'archer', 'rider', 'majora', 'ocarina', 'twilight', 'skyward', 'wind', 'sanrio', 'tear', 'kingdom', 'breath', 'wild', 'festival', 'welcome', 'dread', 'raider', 'tank', 'winged', 'warp', 'shadow'];
        searchTokens.forEach(t => {
            if (distinctiveKeywords.includes(t)) {
                if (apiTokens.includes(t) || normSeries.includes(t)) {
                    score += 800;
                } else {
                    score -= 400; // Penalize generic matches like base Smash Link
                }
            }
        });
        
        if (score > highestScore) {
            highestScore = score;
            bestMatch = item;
        }
    }
    
    return highestScore >= 150 ? bestMatch : null;
}

async function fetchAmiiboImageAndDetails(name, category, cardElement, subPath = "", customImage = "") {
    const cacheKey = `${category}_${subPath}_${name}`;
    
    // 0a. Custom image bundled directly inside Internet Archive ZIP
    if (customImage) {
        state.imagesCache[cacheKey] = {
            image: customImage,
            character: name,
            amiiboSeries: CATEGORY_MAPPINGS[category] || category.replace(/ Amiibo$/i, '')
        };
        applyImageToCard(cardElement, state.imagesCache[cacheKey]);
        return;
    }
    
    // 0b. Direct verified high-accuracy artwork override (e.g. Ocarina of Time Young Link & Young Zelda)
    const normCleanName = normalizeString(cleanAmiiboNameForSearch(name));
    const directArt = getDirectAmiiboArtwork(normCleanName, category, subPath);
    if (directArt) {
        state.imagesCache[cacheKey] = directArt;
        applyImageToCard(cardElement, state.imagesCache[cacheKey]);
        return;
    }
    
    if (state.imagesCache[cacheKey]) {
        applyImageToCard(cardElement, state.imagesCache[cacheKey]);
        return;
    }
    
    // 1. Try to find in loaded memory list
    const match = findAmiiboInList(name, category, subPath);
    if (match) {
        state.imagesCache[cacheKey] = {
            image: match.image,
            character: match.character,
            amiiboSeries: match.amiiboSeries
        };
        applyImageToCard(cardElement, state.imagesCache[cacheKey]);
        return;
    }
    
    // 2. Fallback to individual API call
    const searchName = cleanAmiiboNameForSearch(name);
    try {
        const res = await fetch(`https://www.amiiboapi.org/api/amiibo/?name=${encodeURIComponent(searchName)}`);
        if (!res.ok) throw new Error("Amiibo not found");
        
        const json = await res.json();
        if (json.amiibo && json.amiibo.length > 0) {
            const matchInRes = findAmiiboInList(name, category, subPath) || json.amiibo[0];
            let item = matchInRes;
            
            state.imagesCache[cacheKey] = {
                image: item.image,
                character: item.character,
                amiiboSeries: item.amiiboSeries
            };
            
            applyImageToCard(cardElement, state.imagesCache[cacheKey]);
        }
    } catch (err) {
        // Fallback placeholder without caching so retry is possible
        const fallbackInfo = {
            image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='%23cbd5e1'><path d='M12 2C6.48 2 2 6.48 2 12s4.48 12 12 12 12-4.48 12-12S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z'/></svg>",
            character: name,
            amiiboSeries: category
        };
        applyImageToCard(cardElement, fallbackInfo);
    }
}

function applyImageToCard(cardElement, info) {
    const imgEl = cardElement.querySelector(".amiibo-img");
    if (imgEl) {
        imgEl.src = info.image;
        imgEl.style.opacity = "1";
    }
    if (info.amiiboSeries) {
        const seriesEl = cardElement.querySelector(".amiibo-card-series");
        if (seriesEl) {
            const subLabel = cardElement.dataset?.subLabel;
            if (subLabel && !info.amiiboSeries.toLowerCase().includes(subLabel.toLowerCase())) {
                seriesEl.textContent = `${info.amiiboSeries} • ${subLabel}`;
            } else {
                seriesEl.textContent = info.amiiboSeries;
            }
        }
    }
}

function updateCatalogueSelectionUI() {
    const count = state.selectedCatalogue.size;
    el.catSelectedCount.textContent = count;
    el.btnCatInstall.disabled = count === 0 || !state.isConnected;
}

function renderOnlineCatalogue() {
    el.amiiboGrid.innerHTML = "";
    
    const searchVal = el.searchAmiibo.value.toLowerCase();
    const filterVal = el.filterCategory.value;
    const statusVal = document.getElementById("filter-installed-status")?.value || "all";
    
    let selectedCat = filterVal;
    let selectedSub = null;
    if (filterVal !== "all" && filterVal.includes("::")) {
        const parts = filterVal.split("::");
        selectedCat = parts[0];
        selectedSub = parts[1];
    }
    
    const rendered = new Set();
    
    Object.keys(state.categories).forEach(cat => {
        if (filterVal !== "all" && selectedCat !== cat) return;
        
        const list = state.categories[cat];
        list.forEach(amiibo => {
            if (selectedSub && amiibo.subPath !== selectedSub) return;
            if (searchVal && !amiibo.name.toLowerCase().includes(searchVal)) return;
            
            const targetFolder = getDestinationFolder(cat, amiibo.subPath);
            const cleanFilename = sanitizeName(amiibo.name) + ".bin";
            const expectedRemotePath = fitPathToHardwareLimit(joinPaths("E:/amiibo", targetFolder, cleanFilename));
            const isInstalled = isAmiiboInstalled(amiibo, expectedRemotePath);
            
            if (statusVal === "not_installed" && isInstalled) return;
            if (statusVal === "installed" && !isInstalled) return;
            
            // Deduplicate based on category, subPath and clean name
            const uniqueKey = `${cat}_${amiibo.subPath || ''}_${amiibo.name.toLowerCase().trim()}`;
            if (rendered.has(uniqueKey)) return;
            rendered.add(uniqueKey);
            
            const card = document.createElement("div");
            card.className = "amiibo-card";
            if (state.selectedCatalogue.has(amiibo.path)) {
                card.classList.add("selected");
            }
            
            // Checkbox indicator
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "amiibo-card-checkbox";
            checkbox.checked = state.selectedCatalogue.has(amiibo.path);
            card.appendChild(checkbox);
            
            card.addEventListener("click", (evt) => {
                if (evt.target.closest("button") || evt.target.closest("input[type='checkbox']")) return;
                evt.preventDefault();
                
                const isSelected = state.selectedCatalogue.has(amiibo.path);
                if (isSelected) {
                    state.selectedCatalogue.delete(amiibo.path);
                    card.classList.remove("selected");
                    checkbox.checked = false;
                } else {
                    state.selectedCatalogue.add(amiibo.path);
                    card.classList.add("selected");
                    checkbox.checked = true;
                }
                updateCatalogueSelectionUI();
            });
            
            checkbox.addEventListener("change", () => {
                if (checkbox.checked) {
                    state.selectedCatalogue.add(amiibo.path);
                    card.classList.add("selected");
                } else {
                    state.selectedCatalogue.delete(amiibo.path);
                    card.classList.remove("selected");
                }
                updateCatalogueSelectionUI();
            });
            
            const imgWrap = document.createElement("div");
            imgWrap.className = "amiibo-img-wrap";
            
            const img = document.createElement("img");
            img.className = "amiibo-img";
            img.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'><path fill='%2394a3b8' d='M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z'/></svg>";
            img.style.opacity = "0.3";
            imgWrap.appendChild(img);
            
            const info = document.createElement("div");
            info.className = "amiibo-info";
            
            const nameEl = document.createElement("div");
            nameEl.className = "amiibo-card-name";
            nameEl.textContent = amiibo.name;
            nameEl.title = amiibo.name;
            
            const seriesEl = document.createElement("div");
            seriesEl.className = "amiibo-card-series";
            
            // Build informative series & subfolder label
            let displaySeries = CATEGORY_MAPPINGS[cat] || cat.replace(/ Amiibo$/i, '');
            if (amiibo.subPath) {
                const cleanSub = amiibo.subPath.replace(/^Amiibo Cards\/!?/i, '').replace(/^!?/, '');
                card.dataset.subLabel = cleanSub;
                displaySeries = `${displaySeries} • ${cleanSub}`;
            }
            seriesEl.textContent = displaySeries;
            
            info.appendChild(nameEl);
            info.appendChild(seriesEl);
            
            if (isInstalled) {
                card.classList.add("installed");
                const badge = document.createElement("span");
                badge.className = "amiibo-installed-badge";
                badge.innerHTML = `<span class="material-symbols-rounded" style="font-size: 0.85rem; vertical-align: middle;">check</span> <span>${t("amiibo_installed_badge")}</span>`;
                card.appendChild(badge);
            }
            
            const btnFlash = document.createElement("button");
            btnFlash.style.width = "100%";
            btnFlash.style.marginTop = "8px";
            btnFlash.disabled = !state.isConnected;
            
            if (isInstalled) {
                btnFlash.className = "btn btn-secondary";
                btnFlash.style.borderColor = "rgba(16, 185, 129, 0.4)";
                btnFlash.style.color = "#34d399";
                btnFlash.innerHTML = `<span class="material-symbols-rounded" style="font-size: 1.1rem; color: #34d399;">check_circle</span> ${t("btn_reinstall")}`;
            } else {
                btnFlash.className = "btn btn-primary";
                btnFlash.innerHTML = `<span class="material-symbols-rounded" style="font-size: 1.1rem;">install_mobile</span> ${t("btn_install_single")}`;
            }
            
            btnFlash.addEventListener("click", (evt) => {
                evt.stopPropagation();
                openInstallFolderModal([{ amiibo, category: cat }]);
            });
            
            card.appendChild(imgWrap);
            card.appendChild(info);
            card.appendChild(btnFlash);
            
            el.amiiboGrid.appendChild(card);
            
            // Lazy load images
            fetchAmiiboImageAndDetails(amiibo.name, cat, card, amiibo.subPath || "", amiibo.customImage || "");
        });
    });
    
    if (el.amiiboGrid.children.length === 0) {
        el.amiiboGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 48px;">
                No se encontraron Amiibos con los filtros aplicados.
            </div>
        `;
    }
    updateCatalogueSelectionUI();
}

let _activeInstallList = [];
let _activeFolderBreakdown = {};

function openInstallFolderModal(amiibos) {
    _activeInstallList = amiibos;
    
    // Group items into destination folders and count already installed
    _activeFolderBreakdown = {};
    let alreadyInstalledCount = 0;
    
    amiibos.forEach(item => {
        let targetFolder;
        if (item.amiibo?.subPath) {
            const sub = cleanSubPath(item.amiibo.subPath);
            const baseCat = getCleanCategoryFolder(item.category);
            targetFolder = `${baseCat}_${sub}`;
        } else {
            targetFolder = getCleanCategoryFolder(item.category);
        }
        _activeFolderBreakdown[targetFolder] = (_activeFolderBreakdown[targetFolder] || 0) + 1;
        
        const destinationFolder = joinPaths("E:/amiibo", targetFolder);
        const cleanFilename = sanitizeName(item.amiibo.name) + ".bin";
        const rawRemotePath = joinPaths(destinationFolder, cleanFilename);
        const finalRemotePath = fitPathToHardwareLimit(rawRemotePath);
        
        if (isAmiiboInstalled(item.amiibo, finalRemotePath)) {
            alreadyInstalledCount++;
        }
    });
    
    const folderKeys = Object.keys(_activeFolderBreakdown);
    const singleView = document.getElementById("install-modal-single-view");
    const multiView = document.getElementById("install-modal-multi-view");
    const foldersPreview = document.getElementById("install-folders-preview");
    const skipContainer = document.getElementById("install-skip-container");
    const skipText = document.getElementById("install-skip-text");
    const chkSkip = document.getElementById("chk-skip-installed");
    
    if (alreadyInstalledCount > 0) {
        if (skipContainer) skipContainer.style.display = "block";
        if (chkSkip) chkSkip.checked = true;
        if (skipText) skipText.textContent = t("install_skip_installed_label", { count: alreadyInstalledCount });
    } else {
        if (skipContainer) skipContainer.style.display = "none";
    }
    
    if (folderKeys.length > 1) {
        // Multi-folder batch preview
        if (singleView) singleView.style.display = "none";
        if (multiView) multiView.style.display = "block";
        const multiCountEl = document.getElementById("install-multi-count-text");
        if (multiCountEl) multiCountEl.textContent = amiibos.length;
        
        if (foldersPreview) {
            foldersPreview.innerHTML = "";
            folderKeys.sort().forEach(folder => {
                const count = _activeFolderBreakdown[folder];
                const row = document.createElement("div");
                row.style.display = "flex";
                row.style.alignItems = "center";
                row.style.justifyContent = "space-between";
                row.style.padding = "6px 10px";
                row.style.background = "var(--bg-card)";
                row.style.borderRadius = "6px";
                row.innerHTML = `
                    <span style="display: flex; align-items: center; gap: 6px; font-weight: 600; color: var(--text-primary);">
                        <span class="material-symbols-rounded" style="font-size: 1.1rem; color: var(--primary);">folder</span>
                        ${folder}
                    </span>
                    <span style="color: var(--text-muted); font-size: 0.8rem; font-weight: 500;">${count} Amiibo${count > 1 ? 's' : ''}</span>
                `;
                foldersPreview.appendChild(row);
            });
        }
    } else {
        // Single folder view
        if (singleView) singleView.style.display = "block";
        if (multiView) multiView.style.display = "none";
        el.installCountText.textContent = amiibos.length;
        el.installFolderInput.value = folderKeys[0] || "Amiibos";
        el.installFolderError.style.display = "none";
    }
    
    el.modalInstall.classList.add("active");
}

// --- Modals Handlers ---

let _activeDeleteName = "";
function openDeleteModal(name) {
    _activeDeleteName = name;
    el.deleteMessage.textContent = `¿Seguro que deseas eliminar "${name}"? Esta acción no se puede deshacer.`;
    el.modalDelete.classList.add("active");
}

let _activeRenameOldName = "";
function openRenameModal(name) {
    _activeRenameOldName = name;
    el.renameInput.value = name;
    el.renameError.style.display = "none";
    el.modalRename.classList.add("active");
}

function showWarningModal(warnings) {
    el.warningList.innerHTML = "";
    warnings.forEach(w => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${w.path}</strong>: ${w.error}`;
        el.warningList.appendChild(li);
    });
    el.modalWarning.classList.add("active");
}

// --- Auto Key & Help Modal Handlers ---

async function downloadKeysFromGitHub() {
    el.autoKeyError.style.display = "none";
    el.autoKeyProgress.style.display = "flex";
    el.btnAutoKeyConfirm.disabled = true;
    el.btnAutoKeyCancel.disabled = true;
    
    const urlKey = el.inputKeyUrl ? el.inputKeyUrl.value.trim() : "https://archive.org/download/nintendo-amiibo-nfc-vault/%21Essential%20Files.zip/%21Essential%20Files%2Fkey_retail.bin";
    
    try {
        logEvent(`Descargando key_retail.bin desde: ${urlKey}`);
        const res = await fetch(urlKey);
        if (!res.ok) throw new Error(`No se pudo descargar key_retail.bin (HTTP ${res.status})`);
        const buf = await res.arrayBuffer();
        
        if (buf.byteLength !== 160) {
            throw new Error(`El archivo descargado no mide 160 bytes (mide ${buf.byteLength} bytes). La clave key_retail.bin debe medir exactamente 160 bytes.`);
        }
        
        logEvent("Cargando clave en el dispositivo...");
        const blob = new Blob([buf], { type: "application/octet-stream" });
        
        state.uploadQueue = [{
            kind: "file",
            localPath: "key_retail.bin",
            remotePath: "E:/key_retail.bin",
            file: blob,
            status: "pending"
        }];
        
        renderUploadQueue();
        el.modalAutoKey.classList.remove("active");
        
        document.querySelector('[data-tab="local-tab"]').click();
        await runQueueUpload();
        
        checkEncryptionKeyStatus();
        showToast("Clave key_retail.bin instalada con éxito desde Internet Archive.");
    } catch (err) {
        logEvent(`Error en descarga automática de clave: ${err.message}`);
        el.autoKeyError.textContent = `Error: ${err.message}`;
        el.autoKeyError.style.display = "block";
    } finally {
        el.autoKeyProgress.style.display = "none";
        el.btnAutoKeyConfirm.disabled = false;
        el.btnAutoKeyCancel.disabled = false;
    }
}


// ==========================================
// === DOM Event Listeners ==================
// ==========================================

// Connect Bluetooth
el.btnConnectBle.addEventListener("click", async () => {
    if (!navigator.bluetooth) {
        const msg = getBleUnsupportedMessage();
        showToast(msg, "error");
        logEvent(`[Compatibilidad] ${msg}`);
        return;
    }
    try {
        state.client = new PixlBLEClient(logEvent);
        state.client.onDisconnect = () => {
            setConnectionState(false);
        };
        await state.client.connect();
        setConnectionState(true);
        // Refresh catalog buttons state
        renderOnlineCatalogue();
    } catch (err) {
        showToast(err.message, "error");
        setConnectionState(false);
    }
});

// Connect Simulator
el.btnConnectMock?.addEventListener("click", async () => {
    el.modalHelp?.classList.remove("active");
    state.client = new DevMockClient(logEvent);
    state.client.onDisconnect = () => {
        setConnectionState(false);
    };
    await state.client.connect();
    setConnectionState(true);
    // Refresh catalog buttons state
    renderOnlineCatalogue();
    showToast("Simulador virtual conectado con éxito.");
});

// Disconnect
el.btnDisconnect.addEventListener("click", () => {
    if (state.client) {
        state.client.disconnect();
    }
});

// Tab Switch
document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));
        
        btn.classList.add("active");
        const tabId = btn.getAttribute("data-tab");
        document.getElementById(tabId).classList.add("active");
        
        if (tabId === "catalog-tab" && state.isConnected) {
            renderOnlineCatalogue();
            if (state.installedAmiiboSet.size === 0) {
                scanInstalledAmiibos();
            }
        }
    });
});

// Close modals on clicking outside (overlay click)
document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (evt) => {
        if (evt.target === overlay) {
            overlay.classList.remove("active");
        }
    });
});

// Breadcrumb click navigation
el.explorerBreadcrumb.addEventListener("click", (evt) => {
    const link = evt.target.closest(".breadcrumb-link");
    if (link) {
        state.currentPath = link.getAttribute("data-path");
        refreshExplorer();
    }
});

// Create folder dialog
el.btnNewFolder.addEventListener("click", () => {
    el.folderNameInput.value = "";
    el.folderNameError.style.display = "none";
    el.modalFolder.classList.add("active");
});

el.btnFolderCancel.addEventListener("click", () => {
    el.modalFolder.classList.remove("active");
});

el.btnFolderConfirm.addEventListener("click", async () => {
    const folderName = el.folderNameInput.value.trim();
    if (!folderName) {
        el.folderNameError.textContent = "El nombre de la carpeta no puede estar vacío.";
        el.folderNameError.style.display = "block";
        return;
    }
    
    // Apply character sanitization
    const sanitized = sanitizeName(folderName);
    const newPath = joinPaths(state.currentPath, sanitized);
    
    try {
        const res = await state.client.createFolder(newPath);
        if (res.ok) {
            el.modalFolder.classList.remove("active");
            showToast(`Carpeta "${sanitized}" creada.`);
            refreshExplorer();
        } else {
            el.folderNameError.textContent = `Error: ${res.error}`;
            el.folderNameError.style.display = "block";
        }
    } catch (err) {
        el.folderNameError.textContent = `Fallo de conexión: ${err.message}`;
        el.folderNameError.style.display = "block";
    }
});

// Rename dialog
el.btnRenameCancel.addEventListener("click", () => {
    el.modalRename.classList.remove("active");
});

el.btnRenameConfirm.addEventListener("click", async () => {
    const newName = el.renameInput.value.trim();
    if (!newName) {
        el.renameError.textContent = "El nombre no puede estar vacío.";
        el.renameError.style.display = "block";
        return;
    }
    
    const sanitized = sanitizeName(newName);
    const oldPath = joinPaths(state.currentPath, _activeRenameOldName);
    const newPath = joinPaths(state.currentPath, sanitized);
    
    try {
        const res = await state.client.renamePath(oldPath, newPath);
        if (res.ok) {
            el.modalRename.classList.remove("active");
            showToast("Elemento renombrado con éxito.");
            refreshExplorer();
        } else {
            el.renameError.textContent = `Error: ${res.error}`;
            el.renameError.style.display = "block";
        }
    } catch (err) {
        el.renameError.textContent = `Fallo de conexión: ${err.message}`;
        el.renameError.style.display = "block";
    }
});

// Delete dialog
el.btnDeleteCancel.addEventListener("click", () => {
    el.modalDelete.classList.remove("active");
});

el.btnDeleteConfirm.addEventListener("click", async () => {
    const path = joinPaths(state.currentPath, _activeDeleteName);
    if (isSystemProtectedPath(path)) {
        el.modalDelete.classList.remove("active");
        showToast("Este elemento es parte de la estructura del sistema Allmiibo y no se puede eliminar.", "error");
        return;
    }
    try {
        const res = await state.client.removePath(path);
        if (res.ok) {
            el.modalDelete.classList.remove("active");
            showToast(`"${_activeDeleteName}" eliminado.`);
            refreshExplorer();
            updateStorageBar();
        } else {
            showToast(`Error al eliminar: ${res.error}`, "error");
        }
    } catch (err) {
        showToast(`Fallo de conexión: ${err.message}`, "error");
    }
});

// Check if a path or file is protected and must NEVER be deleted
function isSystemProtectedPath(path) {
    if (!path) return false;
    const norm = path.toLowerCase().replace(/\\/g, '/').trim().replace(/\/+$/, '');
    const parts = norm.split('/').filter(Boolean);
    const name = parts[parts.length - 1] || "";
    
    // 1. Root level: NEVER delete anything directly in root (key_retail.bin, settings.bin, chameleon, amiibolink, etc.)
    if (parts.length <= 1) return true; // 'e:' or 'e:/'
    if (parts.length === 2 && parts[0] === 'e:' && parts[1] !== 'amiibo') {
        return true;
    }
    
    // 2. The main 'E:/amiibo' folder itself is not blocked so we can inspect inside it
    if (norm === 'e:/amiibo') return false;
    
    // 3. System subfolders inside E:/amiibo: data, fav, save
    if (norm === 'e:/amiibo/data' || norm.startsWith('e:/amiibo/data/')) return true;
    if (norm === 'e:/amiibo/fav' || norm.startsWith('e:/amiibo/fav/')) return true;
    if (norm === 'e:/amiibo/save' || norm.startsWith('e:/amiibo/save/')) return true;
    
    // 4. Any direct file/folder named data, fav, save, key_retail, setting
    if (name === 'key_retail.bin' || name === 'setting.bin' || name === 'settings.bin') return true;
    if (name === 'data' || name === 'fav' || name === 'save' || name === 'chameleon') return true;
    
    return false;
}

// Safely delete amiibo files and folders recursively while strictly preserving protected system folders
async function safeWipeAmiibos(dirPath, onProgress, stats) {
    const normDir = dirPath.toLowerCase().replace(/\\/g, '/').trim().replace(/\/+$/, '');
    if (normDir !== 'e:/amiibo' && isSystemProtectedPath(dirPath)) {
        logEvent(`Preservando carpeta protegida del sistema: ${dirPath}`);
        return;
    }
    
    const res = await state.client.readFolder(dirPath);
    if (!res || !res.ok || !res.data) return;
    
    for (const entry of res.data) {
        const entryPath = joinPaths(dirPath, entry.name);
        const normName = entry.name.toLowerCase();
        
        // Skip protected system files & directories (data, fav, save, key_retail, setting, etc.)
        if (normName === "key_retail.bin" || normName === "setting.bin" || normName === "settings.bin" || normName === "save" || normName === "data" || normName === "fav" || normName === "chameleon" || isSystemProtectedPath(entryPath)) {
            logEvent(`Preservando elemento del sistema: ${entryPath}`);
            continue;
        }
        
        if (entry.type === "DIR") {
            // Traverse subdirectory
            await safeWipeAmiibos(entryPath, onProgress, stats);
            // Delete folder after its non-protected children are removed (never delete root or E:/amiibo)
            if (entryPath !== "E:/" && entryPath !== "E:/amiibo" && !isSystemProtectedPath(entryPath)) {
                if (onProgress) onProgress(entryPath);
                const delRes = await state.client.removePath(entryPath).catch(() => ({ ok: false }));
                if (delRes && delRes.ok !== false && stats) {
                    stats.deletedFolders++;
                }
            }
        } else {
            // File: delete amiibo file (.bin or other files)
            if (onProgress) onProgress(entryPath);
            const delRes = await state.client.removePath(entryPath).catch(() => ({ ok: false }));
            if (delRes && delRes.ok !== false && stats) {
                stats.deletedAmiibos++;
            }
        }
    }
}

// Borrar todos los Amiibos con progreso visual (preservando permanentemente toda la raíz, y 'save', 'data', 'fav' dentro de 'amiibo')
el.btnFormat.addEventListener("click", async () => {
    if (!confirm("¿Estás seguro de que deseas eliminar los Amiibos instalados? (Todo lo que esté en la raíz, y las carpetas del sistema 'save', 'data' y 'fav' dentro de 'amiibo' NO se borrarán).")) return;
    
    // Show progress overlay
    const overlay = document.getElementById("modal-delete-progress");
    const statusText = document.getElementById("delete-progress-text");
    const counterText = document.getElementById("delete-progress-counter");
    overlay.classList.add("active");
    
    el.btnFormat.disabled = true;
    let progressCount = 0;
    const stats = { deletedAmiibos: 0, deletedFolders: 0 };
    
    try {
        // 1. Wipe strictly inside E:/amiibo (preserving E:/amiibo/data, fav, save and never touching root)
        await safeWipeAmiibos("E:/amiibo", (currentPath) => {
            progressCount++;
            const shortName = currentPath.split("/").pop();
            statusText.textContent = shortName;
            counterText.textContent = t("modal_del_prog_count", { count: progressCount });
        }, stats);
        
        // 2. Guarantee essential system directories exist inside E:/amiibo
        await ensureSystemFoldersExist();
        
        // 3. Clear local storage registry for installed amiibos
        state.installedAmiiboSet.clear();
        state.installedPathsSet.clear();
        state.installedCatalogueMap.clear();
        localStorage.removeItem("allmiibo_registry_v2");
        
    } catch (err) {
        try { 
            await ensureSystemFoldersExist();
        } catch(e) {}
    } finally {
        overlay.classList.remove("active");
        el.btnFormat.disabled = false;
        state.currentPath = "E:/";
        updateStorageBar();
        refreshExplorer();
        renderOnlineCatalogue();
        
        // 4. Show final delete summary report modal
        showDeleteReportModal(stats.deletedAmiibos, stats.deletedFolders);
    }
});

function showDeleteReportModal(amiibosCount, foldersCount) {
    const amiibosEl = document.getElementById("del-report-amiibos-count");
    const foldersEl = document.getElementById("del-report-folders-count");
    if (amiibosEl) amiibosEl.textContent = amiibosCount;
    if (foldersEl) foldersEl.textContent = foldersCount;
    document.getElementById("modal-delete-report")?.classList.add("active");
}

document.getElementById("btn-del-report-close")?.addEventListener("click", () => {
    document.getElementById("modal-delete-report")?.classList.remove("active");
});

// Close Warnings modal
el.btnWarningClose.addEventListener("click", () => {
    el.modalWarning.classList.remove("active");
});

// Dropzone interactions & Input Browse
el.fileDropzone.addEventListener("click", () => {
    el.inputFiles.click();
});

el.btnUploadFiles.addEventListener("click", () => {
    el.inputFiles.click();
});

el.btnUploadFolder.addEventListener("click", () => {
    el.inputFolder.click();
});

el.inputFiles.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
        handleFilesSelected(e.target.files);
        e.target.value = ""; // reset for future changes
    }
});

el.inputFolder.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
        handleFilesSelected(e.target.files);
        e.target.value = ""; // reset
    }
});

// Dropzone Drag-n-drop events
let _dragCounter = 0;
el.fileDropzone.addEventListener("dragenter", (e) => {
    e.preventDefault();
    _dragCounter++;
    el.fileDropzone.classList.add("drag-over");
});

el.fileDropzone.addEventListener("dragleave", () => {
    _dragCounter--;
    if (_dragCounter <= 0) {
        _dragCounter = 0;
        el.fileDropzone.classList.remove("drag-over");
    }
});

el.fileDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
});

el.fileDropzone.addEventListener("drop", async (e) => {
    e.preventDefault();
    _dragCounter = 0;
    el.fileDropzone.classList.remove("drag-over");
    
    const { items, files } = e.dataTransfer;
    const hasEntryApi = items && items.length > 0 && typeof items[0].webkitGetAsEntry === "function";
    
    if (!hasEntryApi && (!files || files.length === 0)) return;
    
    try {
        const collected = hasEntryApi ? await collectFromDataTransfer(e.dataTransfer) : { folders: new Set(), files: Array.from(files).map(f => ({ relativePath: f.name, file: f })) };
        if (collected.files.length === 0 && collected.folders.size === 0) return;
        
        planUpload(collected.folders, collected.files);
    } catch (err) {
        showToast(`Error al procesar carpetas arrastradas: ${err.message}`, "error");
    }
});

// Queue Actions
el.btnQueueClear.addEventListener("click", () => {
    state.uploadQueue = [];
    renderUploadQueue();
});

// Language Button Listeners (Segmented Control)
document.getElementById("btn-lang-es")?.addEventListener("click", () => setLanguage("es"));
document.getElementById("btn-lang-en")?.addEventListener("click", () => setLanguage("en"));

el.btnQueueStart.addEventListener("click", () => {
    runQueueUpload();
});

el.btnQueueCancel.addEventListener("click", () => {
    state.abortUpload = true;
    showToast("Deteniendo subida...");
});

// Toggle Local Explorer View mode (List vs Grid)
el.btnToggleView.addEventListener("click", () => {
    state.explorerViewMode = state.explorerViewMode === "list" ? "grid" : "list";
    el.btnToggleViewIcon.textContent = state.explorerViewMode === "list" ? "grid_view" : "list";
    el.toggleViewText.textContent = state.explorerViewMode === "list" ? "Vista Cuadrícula" : "Vista Lista";
    refreshExplorer();
});

// Explorer Sort Selection changed
el.explorerSortSelect.addEventListener("change", () => {
    state.explorerSort = el.explorerSortSelect.value;
    renderExplorer(state.currentEntries); // instant local sort and re-render without refetching BLE!
});

// Help Modal Events
el.btnHelp.addEventListener("click", () => {
    el.modalHelp.classList.add("active");
});
el.btnHelpClose.addEventListener("click", () => {
    el.modalHelp.classList.remove("active");
});
document.querySelectorAll("#btn-open-legal, .btn-open-legal-trigger").forEach(btn => {
    btn.addEventListener("click", () => {
        el.modalHelp.classList.add("active");
        const legalSec = document.getElementById("help-legal-section");
        if (legalSec) {
            setTimeout(() => legalSec.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
        }
    });
});

// Auto Key Modal Events
el.btnAutoKey.addEventListener("click", () => {
    el.autoKeyError.style.display = "none";
    el.autoKeyProgress.style.display = "none";
    el.modalAutoKey.classList.add("active");
});
el.btnAutoKeyCancel.addEventListener("click", () => {
    el.modalAutoKey.classList.remove("active");
});
el.btnAutoKeyConfirm.addEventListener("click", downloadKeysFromGitHub);

// DFU Update Modal Events
function updateDfuTriggerStatus() {
    if (state.isConnected) {
        el.btnDfuTrigger.disabled = false;
        el.dfuTriggerStatus.textContent = "(Dispositivo conectado. Haz clic arriba para enviarle el comando de reinicio a DFU automáticamente).";
        el.dfuTriggerStatus.style.color = "var(--primary-hover)";
    } else {
        el.btnDfuTrigger.disabled = true;
        el.dfuTriggerStatus.textContent = "(Conéctate primero al Allmiibo para poder enviarle el comando de reinicio automático).";
        el.dfuTriggerStatus.style.color = "var(--text-muted)";
    }
}

el.btnDfuHelp.addEventListener("click", () => {
    updateDfuTriggerStatus();
    el.modalDfuUpdate.classList.add("active");
});
el.btnDfuClose.addEventListener("click", () => {
    el.modalDfuUpdate.classList.remove("active");
});
el.updateWarningBadge.addEventListener("click", (e) => {
    e.preventDefault();
    updateDfuTriggerStatus();
    el.modalDfuUpdate.classList.add("active");
});
el.btnDfuTrigger.addEventListener("click", async () => {
    if (!state.isConnected) return;
    if (confirm("¿Estás seguro de que deseas reiniciar tu Allmiibo en modo DFU? Se desconectará de esta página.")) {
        showToast("Enviando comando DFU...");
        try {
            await state.client.enterDfu();
            showToast("Allmiibo reiniciado en modo actualización (DFU).");
            el.modalDfuUpdate.classList.remove("active");
        } catch (err) {
            showToast(`Error al reiniciar: ${err.message}`, "error");
        }
    }
});

// Install entire filtered series
el.btnCatInstallSeries.addEventListener("click", () => {
    const searchVal = el.searchAmiibo.value.toLowerCase();
    const filterVal = el.filterCategory.value;
    
    if (filterVal === "all") {
        showToast("Por favor, selecciona una serie o subserie específica en el filtro para instalarla completa.", "error");
        return;
    }
    
    let selectedCat = filterVal;
    let selectedSub = null;
    if (filterVal.includes("::")) {
        const parts = filterVal.split("::");
        selectedCat = parts[0];
        selectedSub = parts[1];
    }
    
    const visibleAmiibos = [];
    const seenNames = new Set();
    const list = state.categories[selectedCat] || [];
    list.forEach(amiibo => {
        if (selectedSub && amiibo.subPath !== selectedSub) return;
        if (searchVal && !amiibo.name.toLowerCase().includes(searchVal)) return;
        
        const key = `${selectedCat}_${amiibo.name.toLowerCase().trim()}`;
        if (seenNames.has(key)) return;
        seenNames.add(key);
        
        visibleAmiibos.push({ amiibo, category: selectedCat });
    });
    
    if (visibleAmiibos.length === 0) {
        showToast("No hay Amiibos visibles en la serie seleccionada para instalar.", "error");
        return;
    }
    
    openInstallFolderModal(visibleAmiibos);
});

// Sync Online Catalogue from Internet Archive
el.btnCatSync.addEventListener("click", () => {
    syncCatalogueFromArchive();
});

// Update Key listeners
el.btnUploadKey.addEventListener("click", () => {
    el.inputKeyFile.click();
});

el.inputKeyFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size !== 160) {
        if (!confirm(`Advertencia: El archivo seleccionado no mide 160 bytes (mide ${file.size} bytes). El archivo key_retail.bin correcto debe medir exactamente 160 bytes para activar la base de datos de Allmiibo. ¿Deseas subirlo de todas formas?`)) {
            e.target.value = "";
            return;
        }
    }
    
    state.uploadQueue = [{
        kind: "file",
        localPath: file.name,
        remotePath: "E:/key_retail.bin",
        file: file,
        status: "pending"
    }];
    
    renderUploadQueue();
    document.querySelector('[data-tab="local-tab"]').click();
    runQueueUpload().then(() => {
        checkEncryptionKeyStatus();
    });
    
    e.target.value = "";
});

// Catalogue Search and Filter
el.searchAmiibo.addEventListener("input", renderOnlineCatalogue);
el.filterCategory.addEventListener("change", () => {
    state.selectedCatalogue.clear(); // Clear selections on filter change
    renderOnlineCatalogue();
});


// Select All visible items matching active filters
el.btnCatSelectAll.addEventListener("click", () => {
    const searchVal = el.searchAmiibo.value.toLowerCase();
    const filterVal = el.filterCategory.value;
    const statusVal = document.getElementById("filter-installed-status")?.value || "all";
    
    let selectedCat = filterVal;
    let selectedSub = null;
    if (filterVal !== "all" && filterVal.includes("::")) {
        const parts = filterVal.split("::");
        selectedCat = parts[0];
        selectedSub = parts[1];
    }
    
    const rendered = new Set();
    
    Object.keys(state.categories).forEach(cat => {
        if (filterVal !== "all" && selectedCat !== cat) return;
        
        const list = state.categories[cat];
        list.forEach(amiibo => {
            if (selectedSub && amiibo.subPath !== selectedSub) return;
            if (searchVal && !amiibo.name.toLowerCase().includes(searchVal)) return;
            
            const targetFolder = getDestinationFolder(cat, amiibo.subPath);
            const cleanFilename = sanitizeName(amiibo.name) + ".bin";
            const expectedRemotePath = fitPathToHardwareLimit(joinPaths("E:/amiibo", targetFolder, cleanFilename));
            const isInstalled = isAmiiboInstalled(amiibo, expectedRemotePath);
            
            if (statusVal === "not_installed" && isInstalled) return;
            if (statusVal === "installed" && !isInstalled) return;
            
            const uniqueKey = `${cat}_${amiibo.subPath || ''}_${amiibo.name.toLowerCase().trim()}`;
            if (rendered.has(uniqueKey)) return;
            rendered.add(uniqueKey);
            
            state.selectedCatalogue.add(amiibo.path);
        });
    });
    
    renderOnlineCatalogue();
});

// Deselect All
el.btnCatDeselectAll.addEventListener("click", () => {
    state.selectedCatalogue.clear();
    renderOnlineCatalogue();
});

// Trigger bulk install folder modal
el.btnCatInstall.addEventListener("click", () => {
    if (state.selectedCatalogue.size === 0) return;
    
    const selectedAmiibos = [];
    state.selectedCatalogue.forEach(path => {
        for (const cat of Object.keys(state.categories)) {
            const match = state.categories[cat].find(a => a.path === path);
            if (match) {
                selectedAmiibos.push({ amiibo: match, category: cat });
                break;
            }
        }
    });
    
    openInstallFolderModal(selectedAmiibos);
});

// Install modal close
el.btnInstallCancel.addEventListener("click", () => {
    el.modalInstall.classList.remove("active");
});

// Install modal confirm and queue
el.btnInstallConfirm.addEventListener("click", async () => {
    const isMultiFolder = Object.keys(_activeFolderBreakdown).length > 1;
    let customFolderName = "";
    
    if (!isMultiFolder) {
        customFolderName = el.installFolderInput.value.trim();
        if (!customFolderName) {
            el.installFolderError.textContent = "El nombre de la carpeta no puede estar vacío.";
            el.installFolderError.style.display = "block";
            return;
        }
    }
    
    // Check if skipping already installed amiibos
    const chkSkip = document.getElementById("chk-skip-installed");
    const shouldSkip = chkSkip ? chkSkip.checked : false;
    
    const uniqueFolders = new Set();
    const fileItems = [];
    const addedRemotePaths = new Set();
    let skippedCount = 0;
    
    // Determine target folder for each item (dynamically grouping subseries)
    _activeInstallList.forEach(item => {
        let targetFolder;
        if (isMultiFolder) {
            if (item.amiibo?.subPath) {
                const sub = cleanSubPath(item.amiibo.subPath);
                const baseCat = getCleanCategoryFolder(item.category);
                targetFolder = `${baseCat}_${sub}`;
            } else {
                targetFolder = getCleanCategoryFolder(item.category);
            }
        } else {
            targetFolder = sanitizeName(customFolderName);
        }
        
        const destinationFolder = joinPaths("E:/amiibo", targetFolder);
        const cleanFilename = sanitizeName(item.amiibo.name) + ".bin";
        const rawRemotePath = joinPaths(destinationFolder, cleanFilename);
        const finalRemotePath = fitPathToHardwareLimit(rawRemotePath);
        
        // Skip if already installed
        if (shouldSkip && isAmiiboInstalled(item.amiibo, finalRemotePath)) {
            skippedCount++;
            return;
        }
        
        // Only queue folder creation if folder DOES NOT already exist on device
        const normDest = destinationFolder.toLowerCase().replace(/\/+$/, '');
        if (!state.existingFoldersSet || !state.existingFoldersSet.has(normDest)) {
            uniqueFolders.add(destinationFolder);
        }
        
        if (addedRemotePaths.has(finalRemotePath)) return;
        addedRemotePaths.add(finalRemotePath);
        
        let downloadUrl = item.amiibo.path;
        if (!downloadUrl.startsWith("http")) {
            downloadUrl = baseDownloadUrl.endsWith('/') 
                ? `${baseDownloadUrl}${item.amiibo.path}` 
                : `${baseDownloadUrl}/${item.amiibo.path}`;
        }
        
        fileItems.push({
            kind: "file",
            localPath: `${item.amiibo.name}`,
            remotePath: finalRemotePath,
            githubUrl: downloadUrl,
            status: "pending"
        });
    });
    
    if (fileItems.length === 0) {
        el.modalInstall.classList.remove("active");
        showToast(t("install_skip_all_installed_warn"), "error");
        return;
    }
    
    const queueItems = [];
    
    // 1. Create all unique new subseries folders first
    uniqueFolders.forEach(folderPath => {
        queueItems.push({
            kind: "folder",
            localPath: folderPath.split("/").pop(),
            remotePath: folderPath,
            status: "pending"
        });
    });
    
    // 2. Add all file items
    queueItems.push(...fileItems);
    
    // Clear selection
    state.selectedCatalogue.clear();
    updateCatalogueSelectionUI();
    el.modalInstall.classList.remove("active");
    
    // Switch to local tab and append items to upload queue
    document.querySelector('[data-tab="local-tab"]').click();
    state.uploadQueue = state.uploadQueue.concat(queueItems);
    renderUploadQueue();
    
    if (skippedCount > 0) {
        showToast(t("toast_install_skipped", { added: fileItems.length, skipped: skippedCount }));
    } else {
        showToast(`Se agregaron ${queueItems.length} elementos a la cola de subida.`);
    }
    
    // Automatically trigger queue processing
    runQueueUpload();
});

// Filter Installed Status Listener
document.getElementById("filter-installed-status")?.addEventListener("change", () => {
    renderOnlineCatalogue();
});

// Scan Installed Button in Catalogue Toolbar
document.getElementById("btn-cat-scan-installed")?.addEventListener("click", () => {
    if (!state.isConnected) {
        showToast("Conecta tu Allmiibo para escanear las figuras instaladas.", "error");
        return;
    }
    scanInstalledAmiibos();
});

// Skip Scan Button Listener
document.getElementById("btn-skip-scan")?.addEventListener("click", () => {
    _abortScan = true;
    const banner = document.getElementById("scanning-progress-banner");
    if (banner) banner.style.display = "none";
    showToast("Omitiendo escaneo de fondo...");
});

// Initialize Language and database
setLanguage(state.lang);
initOnlineCatalogue();

