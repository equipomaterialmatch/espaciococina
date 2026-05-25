const { useState, useRef, useMemo, useEffect } = React;

// Defaults from the Excel reference
const DEFAULT_CONDITIONS = {
    includes: [
        "Todos los materiales, traslado e instalación.",
        "Diseño del mueble y distribución de sus espacios interiores."
    ],
    times: [
        "Fabricación: 30 días continuos.",
        "Instalación: 1 a 5 días."
    ],
    warranty: [
        "Muebles: 1 año por defectos de fabricación."
    ],
    payments: [
        "50% de anticipo para iniciar la fabricación.",
        "50% contra entrega conforme del cliente.",
        "Todo tipo de pago."
    ]
};

const DEFAULT_BANKS = [
    "JESUS DANIEL GARCIA PIMENTEL. RUT: 25.942.966-8",
    "BANCO SCOTIABANK: CTA CORRIENTE 983255752",
    "BANCO CHILE: CTA CORRIENTE 00 148 23192 06",
    "Jesusdanielgarciapimentel@hotmail.com"
];

const INITIAL_DATA = {
    quoteNumber: 'JG' + Math.floor(Math.random() * 9000 + 1000),
    date: new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }),
    city: 'Viña del Mar',
    clientName: '',
    projectName: '',
    address: '',
    message: 'Estimado cliente, a continuación le compartimos un presupuesto personalizado, que incluye los materiales y detalles considerados para su proyecto.',

    // Plantilla Base - Cabecera
    companyName: 'JESÚS DANIEL GARCIA PIMENTEL',
    companyRut: 'RUT: 25.942.966-8',
    companyWeb: 'www.espaciococinas.cl',
    companyPhone: 'Fono: 9-79411472',

    // Plantilla Base - Pie de página
    footerEmail: 'espacioclosetscocinas@gmail.com',
    footerPhone: '+56 9 88255961',
    signatureCompany: 'Espacio closets y cocinas',
    signatureName: 'Jesus García',
    signatureRole: 'Gerente General',

    items: [
        { id: '1', item: '1', detail: 'Mueble de cocina\\n- Mueblería interna 15mm y puertas en 18mm\\n- Bisagra y correderas cierre suave', amount: 0 },
    ],
    conditions: { ...DEFAULT_CONDITIONS },
    banks: [...DEFAULT_BANKS]
};

function AutoResizeTextarea({ value, onChange, className, placeholder }) {
    const textareaRef = useRef(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [value]);

    return (
        <textarea
            ref={textareaRef}
            value={value}
            onChange={onChange}
            className={`resize-none overflow-hidden ${className}`}
            placeholder={placeholder}
            rows={1}
        />
    );
}

function QuoteGenerator() {
    const [data, setData] = useState(() => {
        const saved = localStorage.getItem('espacio_quote_template');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                return {
                    ...INITIAL_DATA,
                    ...parsed,
                    quoteNumber: INITIAL_DATA.quoteNumber,
                    date: INITIAL_DATA.date,
                    clientName: '',
                    projectName: '',
                    address: ''
                };
            } catch (e) { console.error('Error parsing template', e); }
        }
        return INITIAL_DATA;
    });

    const [logo, setLogo] = useState(() => {
        return localStorage.getItem('espacio_quote_logo') || 'assets/logo-presupuestos.png';
    });
    const [isEditing, setIsEditing] = useState(true);
    const fileInputRef = useRef(null);

    // Expose setter for Vanilla JS CRM integration
    useEffect(() => {
        window.setQuoteClientData = (clientData) => {
            setData(prev => ({
                ...prev,
                clientName: clientData.name || '',
                projectName: clientData.project || '',
                address: clientData.address || '',
                quoteNumber: 'JG' + (clientData.id ? clientData.id.slice(-4).toUpperCase() : Math.floor(Math.random() * 9000 + 1000))
            }));
            setIsEditing(true);
        };
    }, []);

    const total = useMemo(() => {
        return data.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    }, [data.items]);

    const handleAddItem = () => {
        const newItem = {
            id: Math.random().toString(36).substr(2, 9),
            item: (data.items.length + 1).toString(),
            detail: '',
            amount: 0
        };
        setData({ ...data, items: [...data.items, newItem] });
    };

    const handleRemoveItem = (id) => {
        setData({ ...data, items: data.items.filter(item => item.id !== id) });
    };

    const handleUpdateItem = (id, field, value) => {
        setData({
            ...data,
            items: data.items.map(item => item.id === id ? { ...item, [field]: value } : item)
        });
    };

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(val);
    };

    const handlePrint = () => {
        setIsEditing(false);
        setTimeout(() => {
            window.print();
            setIsEditing(true);
        }, 100);
    };

    const handleLogoUpload = (e) => {
        const files = e.target.files;
        const file = files && files.length > 0 ? files[0] : null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => { setLogo(reader.result); };
            reader.readAsDataURL(file);
        }
    };

    const handleListChange = (section, idx, value) => {
        const newList = [...data.conditions[section]];
        newList[idx] = value;
        setData({ ...data, conditions: { ...data.conditions, [section]: newList } });
    };

    const handleListAdd = (section) => {
        setData({ ...data, conditions: { ...data.conditions, [section]: [...data.conditions[section], ""] } });
    };

    const handleListRemove = (section, idx) => {
        const newList = [...data.conditions[section]];
        newList.splice(idx, 1);
        setData({ ...data, conditions: { ...data.conditions, [section]: newList } });
    };

    const handleSave = () => {
        if (typeof window.saveQuoteToCRM === 'function') {
            window.saveQuoteToCRM(data, total);
        } else {
            alert("No se pudo guardar: Función de guardado no encontrada.");
        }
    };

    const handleSaveTemplate = () => {
        const templateData = { ...data };
        // Limpiamos los datos del cliente actual para que la plantilla quede genérica
        templateData.clientName = '';
        templateData.projectName = '';
        templateData.address = '';

        localStorage.setItem('espacio_quote_template', JSON.stringify(templateData));
        if (logo) {
            localStorage.setItem('espacio_quote_logo', logo);
        } else {
            localStorage.removeItem('espacio_quote_logo');
        }

        // Notificación visual de éxito (reutilizada del CRM si es posible, o alert)
        if (typeof window.showNotification === 'function') {
            window.showNotification('Plantilla predeterminada guardada exitosamente.', 'success');
        } else {
            alert('Plantilla predeterminada guardada exitosamente.');
        }
    };

    return (
        <div className="bg-slate-100 py-8 px-4 print:bg-white print:p-0 min-h-screen text-slate-800 font-sans">

            {/* Floting Actions */}
            <div className="fixed bottom-6 right-6 flex flex-col gap-3 print:hidden z-50">
                <button onClick={handleSaveTemplate} className="p-4 bg-blue-600 text-white shadow-xl rounded-full hover:bg-blue-700 transition-all flex items-center justify-center gap-2 px-6 group" title="Guardar formato actual como predeterminado (incluyendo logo y condiciones)">
                    <i className="fa-solid fa-floppy-disk text-xl"></i>
                    <span className="font-bold text-xs uppercase tracking-wide hidden max-w-0 opacity-0 group-hover:block gap-2 group-hover:max-w-xs group-hover:opacity-100 transition-all duration-300 whitespace-nowrap overflow-hidden">Guardar Plantilla Base</span>
                </button>
                <button onClick={handleSave} className="p-4 bg-green-600 text-white shadow-xl rounded-full hover:bg-green-700 transition-all flex items-center gap-2 px-6">
                    <span className="font-bold text-sm uppercase tracking-wide">Guardar Presupuesto</span>
                </button>
                <button onClick={() => setIsEditing(!isEditing)} className="p-4 bg-white shadow-xl rounded-full hover:bg-slate-50 border border-slate-200 text-slate-600 transition-all flex justify-center" title={isEditing ? "Vista Previa" : "Editar"}>
                    {isEditing ? <i className="fa-solid fa-gear text-xl"></i> : <i className="fa-solid fa-pen-to-square text-xl"></i>}
                </button>
                <button onClick={handlePrint} className="p-4 bg-[var(--primary)] text-white shadow-xl rounded-full hover:bg-orange-600 transition-all flex items-center gap-2 px-6">
                    <i className="fa-solid fa-print text-xl"></i>
                    <span className="font-bold text-sm uppercase tracking-wide">Exportar PDF</span>
                </button>
            </div>

            {/* A4 Paper Container */}
            <div className={`max-w-[210mm] mx-auto bg-white shadow-2xl print:shadow-none print:max-w-none print:w-full transition-all ${isEditing ? 'border-2 border-blue-100' : ''}`}>

                {/* Header - Matches Excel */}
                <div className="pt-16 pb-8 px-16 flex justify-between items-start">
                    <div className="w-64 h-24 relative group">
                        {logo ? (
                            <div className="relative w-full h-full">
                                <img src={logo} alt="Logo" className="w-full h-full object-contain object-left" />
                                {isEditing && (
                                    <button onClick={() => setLogo(null)} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-6 h-6">
                                        <i className="fa-solid fa-xmark text-xs"></i>
                                    </button>
                                )}
                            </div>
                        ) : (
                            <button onClick={() => { if (fileInputRef.current) fileInputRef.current.click(); }} className={`w-full h-full border-2 border-dashed border-slate-200 rounded flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 transition-all ${!isEditing && 'hidden'}`}>
                                <i className="fa-regular fa-image text-2xl mb-2"></i>
                                <span className="text-xs font-semibold">Subir Logo (Opcional)</span>
                            </button>
                        )}
                        <input type="file" ref={fileInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
                    </div>

                    <div className="text-right text-sm leading-snug font-medium flex flex-col items-end w-72">
                        <input type="text" value={data.companyName} onChange={e => setData({ ...data, companyName: e.target.value })} className={`font-bold text-base mb-1 bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full ${!isEditing && 'pointer-events-none'}`} />
                        <input type="text" value={data.companyRut} onChange={e => setData({ ...data, companyRut: e.target.value })} className={`bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full ${!isEditing && 'pointer-events-none'}`} />
                        <input type="text" value={data.companyWeb} onChange={e => setData({ ...data, companyWeb: e.target.value })} className={`bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full ${!isEditing && 'pointer-events-none'}`} />
                        <input type="text" value={data.companyPhone} onChange={e => setData({ ...data, companyPhone: e.target.value })} className={`bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full ${!isEditing && 'pointer-events-none'}`} />
                    </div>
                </div>

                {/* Date and Quote Number */}
                <div className="px-16 pb-8 flex justify-between items-end">
                    <div className="flex gap-1 text-sm">
                        <input type="text" value={data.city} onChange={e => setData({ ...data, city: e.target.value })} className={`w-24 bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 ${!isEditing && 'pointer-events-none'}`} />
                        <span>,</span>
                        <input type="text" value={data.date} onChange={e => setData({ ...data, date: e.target.value })} className={`w-48 bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 ${!isEditing && 'pointer-events-none'}`} />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-bold">Cot. N°</span>
                        <input type="text" value={data.quoteNumber} onChange={e => setData({ ...data, quoteNumber: e.target.value })} className={`w-24 font-bold bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right ${!isEditing && 'pointer-events-none'}`} />
                    </div>
                </div>

                {/* Client Details */}
                <div className="px-16 pb-6">
                    <table className="w-full text-sm">
                        <tbody>
                            <tr>
                                <td className="w-24 font-bold py-1">Cliente:</td>
                                <td><input type="text" value={data.clientName} onChange={e => setData({ ...data, clientName: e.target.value })} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 ${isEditing && !data.clientName ? 'bg-yellow-50' : ''} ${!isEditing && 'pointer-events-none'}`} placeholder="Nombre del cliente" /></td>
                            </tr>
                            <tr>
                                <td className="w-24 font-bold py-1">Proyecto:</td>
                                <td><input type="text" value={data.projectName} onChange={e => setData({ ...data, projectName: e.target.value })} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 ${isEditing && !data.projectName ? 'bg-yellow-50' : ''} ${!isEditing && 'pointer-events-none'}`} placeholder="Ej: MUEBLES CASA EL ALGARROBAL" /></td>
                            </tr>
                            <tr>
                                <td className="w-24 font-bold py-1">Dirección:</td>
                                <td><input type="text" value={data.address} onChange={e => setData({ ...data, address: e.target.value })} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 ${isEditing && !data.address ? 'bg-yellow-50' : ''} ${!isEditing && 'pointer-events-none'}`} placeholder="Ej: Marchant Pereira 150" /></td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Intro Message */}
                <div className="px-16 pb-6">
                    <AutoResizeTextarea
                        value={data.message}
                        onChange={e => setData({ ...data, message: e.target.value })}
                        className={`w-full text-sm bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 ${!isEditing && 'pointer-events-none'}`}
                    />
                </div>

                {/* Economic Proposal Table */}
                <div className="px-16 pb-8">
                    <h2 className="font-bold text-sm mb-4">PROPUESTA ECONÓMICA:</h2>

                    <table className="w-full text-sm border-collapse border border-black">
                        <thead>
                            <tr className="border-b border-black text-center font-bold">
                                <th className="border-r border-black p-2 w-16">Ítem</th>
                                <th className="border-r border-black p-2 text-left">Detalle</th>
                                <th className="p-2 w-32 border-r border-black">Monto</th>
                                {isEditing && <th className="p-2 w-10 print:hidden border-none text-red-500"><i className="fa-solid fa-gear text-base mx-auto"></i></th>}
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((item, index) => (
                                <tr key={item.id} className="border-b border-black group">
                                    <td className="border-r border-black p-2 align-top text-center font-bold">
                                        <input type="text" value={item.item} onChange={e => handleUpdateItem(item.id, 'item', e.target.value)} className={`w-full text-center font-bold bg-transparent border-0 p-0 ${!isEditing && 'pointer-events-none'}`} />
                                    </td>
                                    <td className="border-r border-black p-2 align-top">
                                        <AutoResizeTextarea
                                            value={item.detail}
                                            onChange={e => handleUpdateItem(item.id, 'detail', e.target.value)}
                                            className={`w-full bg-transparent border-0 p-0 ${!isEditing && 'pointer-events-none'}`}
                                            placeholder="Ej: Mueblería interna 15mm y puertas en 18mm..."
                                        />
                                    </td>
                                    <td className="p-2 align-top border-r border-black">
                                        <div className="flex items-center justify-between">
                                            <span>$</span>
                                            <input type="number" value={item.amount} onChange={e => handleUpdateItem(item.id, 'amount', e.target.value)} className={`w-20 text-right font-medium bg-transparent border-0 p-0 focus:ring-0 ${!isEditing && 'pointer-events-none'}`} />
                                        </div>
                                    </td>
                                    {isEditing && (
                                        <td className="p-2 align-top text-center print:hidden border-none border-l-0">
                                            <button onClick={() => handleRemoveItem(item.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <i className="fa-solid fa-trash-can text-base"></i>
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}

                            {isEditing && (
                                <tr className="print:hidden">
                                    <td colSpan={4} className="p-2 border-b border-black">
                                        <button onClick={handleAddItem} className="flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:opacity-70">
                                            <i className="fa-solid fa-plus text-xs"></i> Añadir Fila
                                        </button>
                                    </td>
                                </tr>
                            )}

                            {/* Totals */}
                            <tr className="font-bold border-b-2 border-black">
                                <td colSpan={2} className="border-r border-black p-2 text-right">Total General</td>
                                <td className="p-2 border-r border-black text-right">{formatCurrency(total)}</td>
                                {isEditing && <td className="print:hidden border-none"></td>}
                            </tr>
                        </tbody>
                    </table>
                    <p className="text-right text-xs mt-1 italic">Valor no incluye IVA</p>
                </div>

                {/* Conditions and Terms */}
                <div className="px-16 pb-12 text-sm space-y-6">

                    {/* Section: Incluye */}
                    <div>
                        <h3 className="font-bold mb-1">Incluye:</h3>
                        <ul className="list-inside">
                            {data.conditions.includes.map((cond, idx) => (
                                <li key={idx} className="flex items-start gap-1 group">
                                    <span>*</span>
                                    <AutoResizeTextarea value={cond} onChange={e => handleListChange('includes', idx, e.target.value)} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline ${!isEditing && 'pointer-events-none'}`} />
                                    {isEditing && <button onClick={() => handleListRemove('includes', idx)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><i className="fa-solid fa-xmark text-xs"></i></button>}
                                </li>
                            ))}
                        </ul>
                        {isEditing && <button onClick={() => handleListAdd('includes')} className="mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden"><i className="fa-solid fa-plus text-xs"></i> Añadir viñeta</button>}
                    </div>

                    {/* Section: Tiempos */}
                    <div>
                        <h3 className="font-bold mb-1">TIEMPOS DE EJECUCIÓN:</h3>
                        <ul className="list-inside">
                            {data.conditions.times.map((cond, idx) => (
                                <li key={idx} className="flex items-start gap-1 group">
                                    <AutoResizeTextarea value={cond} onChange={e => handleListChange('times', idx, e.target.value)} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline ${!isEditing && 'pointer-events-none'}`} />
                                    {isEditing && <button onClick={() => handleListRemove('times', idx)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><i className="fa-solid fa-xmark text-xs"></i></button>}
                                </li>
                            ))}
                        </ul>
                        {isEditing && <button onClick={() => handleListAdd('times')} className="mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden"><i className="fa-solid fa-plus text-xs"></i> Añadir viñeta</button>}
                    </div>

                    {/* Section: Garantía */}
                    <div>
                        <h3 className="font-bold mb-1">GARANTÍA:</h3>
                        <ul className="list-inside">
                            {data.conditions.warranty.map((cond, idx) => (
                                <li key={idx} className="flex items-start gap-1 group">
                                    <AutoResizeTextarea value={cond} onChange={e => handleListChange('warranty', idx, e.target.value)} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline ${!isEditing && 'pointer-events-none'}`} />
                                    {isEditing && <button onClick={() => handleListRemove('warranty', idx)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><i className="fa-solid fa-xmark text-xs"></i></button>}
                                </li>
                            ))}
                        </ul>
                        {isEditing && <button onClick={() => handleListAdd('warranty')} className="mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden"><i className="fa-solid fa-plus text-xs"></i> Añadir viñeta</button>}
                    </div>

                    {/* Section: Pago */}
                    <div>
                        <h3 className="font-bold mb-1">CONDICIONES DE PAGO:</h3>
                        <ul className="list-inside">
                            {data.conditions.payments.map((cond, idx) => (
                                <li key={idx} className="flex items-start gap-1 group">
                                    <span>*</span>
                                    <AutoResizeTextarea value={cond} onChange={e => handleListChange('payments', idx, e.target.value)} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline ${!isEditing && 'pointer-events-none'}`} />
                                    {isEditing && <button onClick={() => handleListRemove('payments', idx)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><i className="fa-solid fa-xmark text-xs"></i></button>}
                                </li>
                            ))}
                        </ul>
                        {isEditing && <button onClick={() => handleListAdd('payments')} className="mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden"><i className="fa-solid fa-plus text-xs"></i> Añadir viñeta</button>}
                    </div>

                    {/* Section: Bancos */}
                    <div>
                        <h3 className="font-bold mb-1">DATOS PARA TRANSFERENCIAS:</h3>
                        <ul className="list-inside">
                            {data.banks.map((b, idx) => (
                                <li key={idx} className="flex items-start gap-1 group">
                                    <AutoResizeTextarea value={b} onChange={e => { const nb = [...data.banks]; nb[idx] = e.target.value; setData({ ...data, banks: nb }) }} className={`w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline uppercase ${!isEditing && 'pointer-events-none'}`} />
                                    {isEditing && <button onClick={() => { const nb = [...data.banks]; nb.splice(idx, 1); setData({ ...data, banks: nb }) }} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><i className="fa-solid fa-xmark text-xs"></i></button>}
                                </li>
                            ))}
                        </ul>
                        {isEditing && <button onClick={() => setData({ ...data, banks: [...data.banks, "NUEVA CUENTA"] })} className="mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden"><i className="fa-solid fa-plus text-xs"></i> Añadir banco</button>}
                    </div>

                </div>

                {/* Footer info & Signature */}
                <div className="px-16 pb-20 pt-16 flex justify-between items-end text-sm">
                    <div className="leading-snug w-64">
                        <div className="flex flex-col">
                            <span className="font-bold">Correo contacto:</span>
                            <input type="text" value={data.footerEmail} onChange={e => setData({ ...data, footerEmail: e.target.value })} className={`bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 w-full ${!isEditing && 'pointer-events-none'}`} />
                        </div>
                        <div className="flex flex-col mt-1">
                            <span className="font-bold">Celular:</span>
                            <input type="text" value={data.footerPhone} onChange={e => setData({ ...data, footerPhone: e.target.value })} className={`bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 w-full ${!isEditing && 'pointer-events-none'}`} />
                        </div>
                    </div>
                    <div className="text-center w-64 flex flex-col items-center">
                        <p className="mb-4">Atentamente,</p>
                        <input type="text" value={data.signatureCompany} onChange={e => setData({ ...data, signatureCompany: e.target.value })} className={`font-bold bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-center w-full ${!isEditing && 'pointer-events-none'}`} />
                        <input type="text" value={data.signatureName} onChange={e => setData({ ...data, signatureName: e.target.value })} className={`font-bold bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-center w-full ${!isEditing && 'pointer-events-none'}`} />
                        <input type="text" value={data.signatureRole} onChange={e => setData({ ...data, signatureRole: e.target.value })} className={`bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-center w-full ${!isEditing && 'pointer-events-none'}`} />
                    </div>
                </div>

            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        @media print {
          body * { visibility: hidden !important; }
          #quotesSection, #quotesSection *, #quote-generator-root, #quote-generator-root * { visibility: visible !important; }
          #quotesSection { position: absolute; left: 0; top: 0; width: 100% !important; background: white !important; padding: 0 !important; }
          .print\\:hidden { display: none !important; }
          @page { margin: 1.5cm; }
        }
      `}} />
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('quote-generator-root'));
root.render(<QuoteGenerator />);
