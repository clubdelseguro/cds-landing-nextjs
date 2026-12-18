import { useEffect, useState } from 'react';
import Head from 'next/head';
import { NavBar } from '../../components/NavBar';
import { CotizaAhoraConNosotros } from '../../components/CotizaAhoraConNosotros';
import { TextField } from '@mui/material';

const formatearRut = (value) => {
    let rutLimpio = value.replace(/[^0-9kK]/g, '').toUpperCase();
    if (rutLimpio.length <= 1) return rutLimpio;
    const dv = rutLimpio.slice(-1);
    let cuerpo = rutLimpio.slice(0, -1);
    cuerpo = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${cuerpo}-${dv}`;
};

const validarRut = (rutCompleto) => {
    const rutLimpio = rutCompleto.replace(/\./g, '').replace('-', '');
    if (rutLimpio.length < 8) return false;
    const cuerpo = rutLimpio.slice(0, -1);
    const dv = rutLimpio.slice(-1).toUpperCase();
    let suma = 0;
    let multiplo = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += multiplo * parseInt(cuerpo.charAt(i), 10);
        multiplo = multiplo < 7 ? multiplo + 1 : 2;
    }
    const dvEsperado = 11 - (suma % 11);
    const dvFinal = dvEsperado === 11 ? '0' : dvEsperado === 10 ? 'K' : dvEsperado.toString();
    return dvFinal === dv;
};

const esUrlDelMapa = (url) => {
    if (typeof url !== 'string' || !url) return false;
    try {
        return new URL(url).origin === 'https://trackercds.clubdelseguro.cl';
    } catch (err) {
        return false;
    }
};

export default function RevisarGeolocalizacion() {
    const [rut, setRut] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [mapaUrl, setMapaUrl] = useState('');

    useEffect(() => {
        if (!mapaUrl) return undefined;
        document.body.classList.add('geolocalizacion-mapa');
        window.scrollTo(0, 0);
        return () => {
            document.body.classList.remove('geolocalizacion-mapa');
        };
    }, [mapaUrl]);

    const consultar = async () => {
        if (!validarRut(rut)) {
            setError('RUT no válido');
            return;
        }

        setLoading(true);
        setError('');
        setMapaUrl('');

        try {
            const response = await fetch('/api/geotag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rut }),
            });
            const data = await response.json().catch(() => ({}));

            if (response.status === 200 && esUrlDelMapa(data.url)) {
                setMapaUrl(data.url);
                return;
            }

            if (response.status === 200) {
                setError('No se pudo abrir la geolocalización');
                return;
            }

            setError(data.message || 'No se pudo revisar la geolocalización');
        } catch (err) {
            setError('No se pudo consultar la geolocalización');
        } finally {
            setLoading(false);
        }
    };

    if (mapaUrl) {
        return (
            <div style={{ width: '100%', minHeight: '100vh', backgroundColor: '#ffffff' }}>
                <Head>
                    <title>Revisar mi geolocalización | Club del Seguro</title>
                </Head>
                <style>{`
                    body.geolocalizacion-mapa .navbar { position: relative !important; top: auto !important; }
                    body.geolocalizacion-mapa .contenido { margin-bottom: 0 !important; }
                    body.geolocalizacion-mapa .App > .root { display: none !important; }
                `}</style>
                <NavBar />
                <iframe
                    id="mapa-geolocalizacion"
                    title="Geolocalización del asegurado"
                    src={mapaUrl}
                    style={{
                        width: '100%',
                        height: '65vh',
                        border: 'none',
                        display: 'block',
                        backgroundColor: '#f4f4f4',
                    }}
                />
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <Head>
                <title>Revisar mi geolocalización | Club del Seguro</title>
            </Head>
            <div className="root-header-error-page" />
            <NavBar />
            <div className="body" style={{ width: '100%' }}>
                <div className="root-error-page" style={{ marginLeft: '10px', marginRight: '10px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '48px 0 24px' }}>
                            <h1 style={{ fontSize: '40px', fontWeight: '900', color: '#1a1a1a', lineHeight: '1.25', marginBottom: '14px', letterSpacing: '-0.5px' }}>
                                Revisa tu <span style={{ color: '#FF521B' }}>geolocalización</span>
                            </h1>
                            <p style={{ fontSize: '16px', color: '#666', lineHeight: '1.6', maxWidth: '440px', marginBottom: '36px' }}>
                                Ingresa el RUT del asegurado para ver tu geolocalización.
                            </p>
                            <div style={{ width: '100%', maxWidth: '560px', textAlign: 'left' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1a1a1a', marginBottom: '8px' }}>
                                    RUT del asegurado
                                </label>
                                <div className="input-row-responsive" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <TextField
                                        type="text"
                                        placeholder="Ej: 12.345.678-9"
                                        value={rut}
                                        onChange={(event) => {
                                            setRut(formatearRut(event.target.value));
                                            setError('');
                                            setMapaUrl('');
                                        }}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter' && !loading && rut.trim()) consultar();
                                        }}
                                        error={error === 'RUT no válido'}
                                        helperText={error === 'RUT no válido' ? error : ' '}
                                        fullWidth
                                        size="medium"
                                        inputProps={{ maxLength: 12 }}
                                        sx={{
                                            flex: 1,
                                            minWidth: '220px',
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: '12px',
                                                backgroundColor: '#fff',
                                                fontSize: '16px',
                                                '&.Mui-focused fieldset': { borderColor: '#FF521B', borderWidth: '2px' },
                                            },
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={consultar}
                                        disabled={loading || !rut.trim()}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            height: '52px',
                                            padding: '0 24px',
                                            borderRadius: '12px',
                                            backgroundColor: '#FF521B',
                                            color: '#fff',
                                            fontSize: '15px',
                                            fontWeight: '700',
                                            border: 'none',
                                            cursor: loading ? 'default' : 'pointer',
                                            opacity: loading || !rut.trim() ? 0.55 : 1,
                                            minWidth: '160px',
                                        }}
                                    >
                                        {loading ? 'Consultando...' : 'Consultar'}
                                    </button>
                                </div>
                                {error && error !== 'RUT no válido' && (
                                    <p style={{ margin: '8px 0 0', color: '#b91c1c', fontSize: '14px', fontWeight: '700' }}>
                                        {error}
                                    </p>
                                )}
                            </div>
                        </div>
                </div>
                <CotizaAhoraConNosotros />
            </div>
        </div>
    );
}
