"use strict";

var _slicedToArray = (function () { function sliceIterator(arr, i) { var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i["return"]) _i["return"](); } finally { if (_d) throw _e; } } return _arr; } return function (arr, i) { if (Array.isArray(arr)) { return arr; } else if (Symbol.iterator in Object(arr)) { return sliceIterator(arr, i); } else { throw new TypeError("Invalid attempt to destructure non-iterable instance"); } }; })();

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

function _toConsumableArray(arr) { if (Array.isArray(arr)) { for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) arr2[i] = arr[i]; return arr2; } else { return Array.from(arr); } }

function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }

var _React = React;
var useState = _React.useState;
var useRef = _React.useRef;
var useMemo = _React.useMemo;
var useEffect = _React.useEffect;

// Defaults from the Excel reference
var DEFAULT_CONDITIONS = {
    includes: ["Todos los materiales, traslado e instalación.", "Diseño del mueble y distribución de sus espacios interiores."],
    times: ["Fabricación: 30 días continuos.", "Instalación: 1 a 5 días."],
    warranty: ["Muebles: 1 año por defectos de fabricación."],
    payments: ["50% de anticipo para iniciar la fabricación.", "50% contra entrega conforme del cliente.", "Todo tipo de pago."]
};

var DEFAULT_BANKS = ["JESUS DANIEL GARCIA PIMENTEL. RUT: 25.942.966-8", "BANCO SCOTIABANK: CTA CORRIENTE 983255752", "BANCO CHILE: CTA CORRIENTE 00 148 23192 06", "Jesusdanielgarciapimentel@hotmail.com"];

var INITIAL_DATA = {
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

    items: [{ id: '1', item: '1', detail: 'Mueble de cocina\\n- Mueblería interna 15mm y puertas en 18mm\\n- Bisagra y correderas cierre suave', amount: 0 }],
    conditions: _extends({}, DEFAULT_CONDITIONS),
    banks: [].concat(DEFAULT_BANKS)
};

function AutoResizeTextarea(_ref) {
    var value = _ref.value;
    var onChange = _ref.onChange;
    var className = _ref.className;
    var placeholder = _ref.placeholder;

    var textareaRef = useRef(null);

    useEffect(function () {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [value]);

    return React.createElement("textarea", {
        ref: textareaRef,
        value: value,
        onChange: onChange,
        className: "resize-none overflow-hidden " + className,
        placeholder: placeholder,
        rows: 1
    });
}

function QuoteGenerator() {
    var _useState = useState(function () {
        var saved = localStorage.getItem('espacio_quote_template');
        if (saved) {
            try {
                var parsed = JSON.parse(saved);
                return _extends({}, INITIAL_DATA, parsed, {
                    quoteNumber: INITIAL_DATA.quoteNumber,
                    date: INITIAL_DATA.date,
                    clientName: '',
                    projectName: '',
                    address: ''
                });
            } catch (e) {
                console.error('Error parsing template', e);
            }
        }
        return INITIAL_DATA;
    });

    var _useState2 = _slicedToArray(_useState, 2);

    var data = _useState2[0];
    var setData = _useState2[1];

    var _useState3 = useState(function () {
        return localStorage.getItem('espacio_quote_logo') || 'assets/logo-presupuestos.png';
    });

    var _useState32 = _slicedToArray(_useState3, 2);

    var logo = _useState32[0];
    var setLogo = _useState32[1];

    var _useState4 = useState(true);

    var _useState42 = _slicedToArray(_useState4, 2);

    var isEditing = _useState42[0];
    var setIsEditing = _useState42[1];

    var fileInputRef = useRef(null);

    // Expose setter for Vanilla JS CRM integration
    useEffect(function () {
        window.setQuoteClientData = function (clientData) {
            setData(function (prev) {
                return _extends({}, prev, {
                    clientName: clientData.name || '',
                    projectName: clientData.project || '',
                    address: clientData.address || '',
                    quoteNumber: 'JG' + (clientData.id ? clientData.id.slice(-4).toUpperCase() : Math.floor(Math.random() * 9000 + 1000))
                });
            });
            setIsEditing(true);
        };
    }, []);

    var total = useMemo(function () {
        return data.items.reduce(function (sum, item) {
            return sum + (Number(item.amount) || 0);
        }, 0);
    }, [data.items]);

    var handleAddItem = function handleAddItem() {
        var newItem = {
            id: Math.random().toString(36).substr(2, 9),
            item: (data.items.length + 1).toString(),
            detail: '',
            amount: 0
        };
        setData(_extends({}, data, { items: [].concat(_toConsumableArray(data.items), [newItem]) }));
    };

    var handleRemoveItem = function handleRemoveItem(id) {
        setData(_extends({}, data, { items: data.items.filter(function (item) {
                return item.id !== id;
            }) }));
    };

    var handleUpdateItem = function handleUpdateItem(id, field, value) {
        setData(_extends({}, data, {
            items: data.items.map(function (item) {
                return item.id === id ? _extends({}, item, _defineProperty({}, field, value)) : item;
            })
        }));
    };

    var formatCurrency = function formatCurrency(val) {
        return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(val);
    };

    var handlePrint = function handlePrint() {
        setIsEditing(false);
        setTimeout(function () {
            window.print();
            setIsEditing(true);
        }, 100);
    };

    var handleLogoUpload = function handleLogoUpload(e) {
        var files = e.target.files;
        var file = files && files.length > 0 ? files[0] : null;
        if (file) {
            (function () {
                var reader = new FileReader();
                reader.onloadend = function () {
                    setLogo(reader.result);
                };
                reader.readAsDataURL(file);
            })();
        }
    };

    var handleListChange = function handleListChange(section, idx, value) {
        var newList = [].concat(_toConsumableArray(data.conditions[section]));
        newList[idx] = value;
        setData(_extends({}, data, { conditions: _extends({}, data.conditions, _defineProperty({}, section, newList)) }));
    };

    var handleListAdd = function handleListAdd(section) {
        setData(_extends({}, data, { conditions: _extends({}, data.conditions, _defineProperty({}, section, [].concat(_toConsumableArray(data.conditions[section]), [""]))) }));
    };

    var handleListRemove = function handleListRemove(section, idx) {
        var newList = [].concat(_toConsumableArray(data.conditions[section]));
        newList.splice(idx, 1);
        setData(_extends({}, data, { conditions: _extends({}, data.conditions, _defineProperty({}, section, newList)) }));
    };

    var handleSave = function handleSave() {
        if (typeof window.saveQuoteToCRM === 'function') {
            window.saveQuoteToCRM(data, total);
        } else {
            alert("No se pudo guardar: Función de guardado no encontrada.");
        }
    };

    var handleSaveTemplate = function handleSaveTemplate() {
        var templateData = _extends({}, data);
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

    return React.createElement(
        "div",
        { className: "bg-slate-100 py-8 px-4 print:bg-white print:p-0 min-h-screen text-slate-800 font-sans" },
        React.createElement(
            "div",
            { className: "fixed bottom-6 right-6 flex flex-col gap-3 print:hidden z-50" },
            React.createElement(
                "button",
                { onClick: handleSaveTemplate, className: "p-4 bg-blue-600 text-white shadow-xl rounded-full hover:bg-blue-700 transition-all flex items-center justify-center gap-2 px-6 group", title: "Guardar formato actual como predeterminado (incluyendo logo y condiciones)" },
                React.createElement("i", { className: "fa-solid fa-floppy-disk text-xl" }),
                React.createElement(
                    "span",
                    { className: "font-bold text-xs uppercase tracking-wide hidden max-w-0 opacity-0 group-hover:block gap-2 group-hover:max-w-xs group-hover:opacity-100 transition-all duration-300 whitespace-nowrap overflow-hidden" },
                    "Guardar Plantilla Base"
                )
            ),
            React.createElement(
                "button",
                { onClick: handleSave, className: "p-4 bg-green-600 text-white shadow-xl rounded-full hover:bg-green-700 transition-all flex items-center gap-2 px-6" },
                React.createElement(
                    "span",
                    { className: "font-bold text-sm uppercase tracking-wide" },
                    "Guardar Presupuesto"
                )
            ),
            React.createElement(
                "button",
                { onClick: function () {
                        return setIsEditing(!isEditing);
                    }, className: "p-4 bg-white shadow-xl rounded-full hover:bg-slate-50 border border-slate-200 text-slate-600 transition-all flex justify-center", title: isEditing ? "Vista Previa" : "Editar" },
                isEditing ? React.createElement("i", { className: "fa-solid fa-gear text-xl" }) : React.createElement("i", { className: "fa-solid fa-pen-to-square text-xl" })
            ),
            React.createElement(
                "button",
                { onClick: handlePrint, className: "p-4 bg-[var(--primary)] text-white shadow-xl rounded-full hover:bg-orange-600 transition-all flex items-center gap-2 px-6" },
                React.createElement("i", { className: "fa-solid fa-print text-xl" }),
                React.createElement(
                    "span",
                    { className: "font-bold text-sm uppercase tracking-wide" },
                    "Exportar PDF"
                )
            )
        ),
        React.createElement(
            "div",
            { className: "max-w-[210mm] mx-auto bg-white shadow-2xl print:shadow-none print:max-w-none print:w-full transition-all " + (isEditing ? 'border-2 border-blue-100' : '') },
            React.createElement(
                "div",
                { className: "pt-16 pb-8 px-16 flex justify-between items-start" },
                React.createElement(
                    "div",
                    { className: "w-64 h-24 relative group" },
                    logo ? React.createElement(
                        "div",
                        { className: "relative w-full h-full" },
                        React.createElement("img", { src: logo, alt: "Logo", className: "w-full h-full object-contain object-left" }),
                        isEditing && React.createElement(
                            "button",
                            { onClick: function () {
                                    return setLogo(null);
                                }, className: "absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-6 h-6" },
                            React.createElement("i", { className: "fa-solid fa-xmark text-xs" })
                        )
                    ) : React.createElement(
                        "button",
                        { onClick: function () {
                                if (fileInputRef.current) fileInputRef.current.click();
                            }, className: "w-full h-full border-2 border-dashed border-slate-200 rounded flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 transition-all " + (!isEditing && 'hidden') },
                        React.createElement("i", { className: "fa-regular fa-image text-2xl mb-2" }),
                        React.createElement(
                            "span",
                            { className: "text-xs font-semibold" },
                            "Subir Logo (Opcional)"
                        )
                    ),
                    React.createElement("input", { type: "file", ref: fileInputRef, onChange: handleLogoUpload, className: "hidden", accept: "image/*" })
                ),
                React.createElement(
                    "div",
                    { className: "text-right text-sm leading-snug font-medium flex flex-col items-end w-72" },
                    React.createElement("input", { type: "text", value: data.companyName, onChange: function (e) {
                            return setData(_extends({}, data, { companyName: e.target.value }));
                        }, className: "font-bold text-base mb-1 bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full " + (!isEditing && 'pointer-events-none') }),
                    React.createElement("input", { type: "text", value: data.companyRut, onChange: function (e) {
                            return setData(_extends({}, data, { companyRut: e.target.value }));
                        }, className: "bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full " + (!isEditing && 'pointer-events-none') }),
                    React.createElement("input", { type: "text", value: data.companyWeb, onChange: function (e) {
                            return setData(_extends({}, data, { companyWeb: e.target.value }));
                        }, className: "bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full " + (!isEditing && 'pointer-events-none') }),
                    React.createElement("input", { type: "text", value: data.companyPhone, onChange: function (e) {
                            return setData(_extends({}, data, { companyPhone: e.target.value }));
                        }, className: "bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right w-full " + (!isEditing && 'pointer-events-none') })
                )
            ),
            React.createElement(
                "div",
                { className: "px-16 pb-8 flex justify-between items-end" },
                React.createElement(
                    "div",
                    { className: "flex gap-1 text-sm" },
                    React.createElement("input", { type: "text", value: data.city, onChange: function (e) {
                            return setData(_extends({}, data, { city: e.target.value }));
                        }, className: "w-24 bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 " + (!isEditing && 'pointer-events-none') }),
                    React.createElement(
                        "span",
                        null,
                        ","
                    ),
                    React.createElement("input", { type: "text", value: data.date, onChange: function (e) {
                            return setData(_extends({}, data, { date: e.target.value }));
                        }, className: "w-48 bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 " + (!isEditing && 'pointer-events-none') })
                ),
                React.createElement(
                    "div",
                    { className: "flex items-center gap-2" },
                    React.createElement(
                        "span",
                        { className: "font-bold" },
                        "Cot. N°"
                    ),
                    React.createElement("input", { type: "text", value: data.quoteNumber, onChange: function (e) {
                            return setData(_extends({}, data, { quoteNumber: e.target.value }));
                        }, className: "w-24 font-bold bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-right " + (!isEditing && 'pointer-events-none') })
                )
            ),
            React.createElement(
                "div",
                { className: "px-16 pb-6" },
                React.createElement(
                    "table",
                    { className: "w-full text-sm" },
                    React.createElement(
                        "tbody",
                        null,
                        React.createElement(
                            "tr",
                            null,
                            React.createElement(
                                "td",
                                { className: "w-24 font-bold py-1" },
                                "Cliente:"
                            ),
                            React.createElement(
                                "td",
                                null,
                                React.createElement("input", { type: "text", value: data.clientName, onChange: function (e) {
                                        return setData(_extends({}, data, { clientName: e.target.value }));
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 " + (isEditing && !data.clientName ? 'bg-yellow-50' : '') + " " + (!isEditing && 'pointer-events-none'), placeholder: "Nombre del cliente" })
                            )
                        ),
                        React.createElement(
                            "tr",
                            null,
                            React.createElement(
                                "td",
                                { className: "w-24 font-bold py-1" },
                                "Proyecto:"
                            ),
                            React.createElement(
                                "td",
                                null,
                                React.createElement("input", { type: "text", value: data.projectName, onChange: function (e) {
                                        return setData(_extends({}, data, { projectName: e.target.value }));
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 " + (isEditing && !data.projectName ? 'bg-yellow-50' : '') + " " + (!isEditing && 'pointer-events-none'), placeholder: "Ej: MUEBLES CASA EL ALGARROBAL" })
                            )
                        ),
                        React.createElement(
                            "tr",
                            null,
                            React.createElement(
                                "td",
                                { className: "w-24 font-bold py-1" },
                                "Dirección:"
                            ),
                            React.createElement(
                                "td",
                                null,
                                React.createElement("input", { type: "text", value: data.address, onChange: function (e) {
                                        return setData(_extends({}, data, { address: e.target.value }));
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 " + (isEditing && !data.address ? 'bg-yellow-50' : '') + " " + (!isEditing && 'pointer-events-none'), placeholder: "Ej: Marchant Pereira 150" })
                            )
                        )
                    )
                )
            ),
            React.createElement(
                "div",
                { className: "px-16 pb-6" },
                React.createElement(AutoResizeTextarea, {
                    value: data.message,
                    onChange: function (e) {
                        return setData(_extends({}, data, { message: e.target.value }));
                    },
                    className: "w-full text-sm bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 " + (!isEditing && 'pointer-events-none')
                })
            ),
            React.createElement(
                "div",
                { className: "px-16 pb-8" },
                React.createElement(
                    "h2",
                    { className: "font-bold text-sm mb-4" },
                    "PROPUESTA ECONÓMICA:"
                ),
                React.createElement(
                    "table",
                    { className: "w-full text-sm border-collapse border border-black" },
                    React.createElement(
                        "thead",
                        null,
                        React.createElement(
                            "tr",
                            { className: "border-b border-black text-center font-bold" },
                            React.createElement(
                                "th",
                                { className: "border-r border-black p-2 w-16" },
                                "Ítem"
                            ),
                            React.createElement(
                                "th",
                                { className: "border-r border-black p-2 text-left" },
                                "Detalle"
                            ),
                            React.createElement(
                                "th",
                                { className: "p-2 w-32 border-r border-black" },
                                "Monto"
                            ),
                            isEditing && React.createElement(
                                "th",
                                { className: "p-2 w-10 print:hidden border-none text-red-500" },
                                React.createElement("i", { className: "fa-solid fa-gear text-base mx-auto" })
                            )
                        )
                    ),
                    React.createElement(
                        "tbody",
                        null,
                        data.items.map(function (item, index) {
                            return React.createElement(
                                "tr",
                                { key: item.id, className: "border-b border-black group" },
                                React.createElement(
                                    "td",
                                    { className: "border-r border-black p-2 align-top text-center font-bold" },
                                    React.createElement("input", { type: "text", value: item.item, onChange: function (e) {
                                            return handleUpdateItem(item.id, 'item', e.target.value);
                                        }, className: "w-full text-center font-bold bg-transparent border-0 p-0 " + (!isEditing && 'pointer-events-none') })
                                ),
                                React.createElement(
                                    "td",
                                    { className: "border-r border-black p-2 align-top" },
                                    React.createElement(AutoResizeTextarea, {
                                        value: item.detail,
                                        onChange: function (e) {
                                            return handleUpdateItem(item.id, 'detail', e.target.value);
                                        },
                                        className: "w-full bg-transparent border-0 p-0 " + (!isEditing && 'pointer-events-none'),
                                        placeholder: "Ej: Mueblería interna 15mm y puertas en 18mm..."
                                    })
                                ),
                                React.createElement(
                                    "td",
                                    { className: "p-2 align-top border-r border-black" },
                                    React.createElement(
                                        "div",
                                        { className: "flex items-center justify-between" },
                                        React.createElement(
                                            "span",
                                            null,
                                            "$"
                                        ),
                                        React.createElement("input", { type: "number", value: item.amount, onChange: function (e) {
                                                return handleUpdateItem(item.id, 'amount', e.target.value);
                                            }, className: "w-20 text-right font-medium bg-transparent border-0 p-0 focus:ring-0 " + (!isEditing && 'pointer-events-none') })
                                    )
                                ),
                                isEditing && React.createElement(
                                    "td",
                                    { className: "p-2 align-top text-center print:hidden border-none border-l-0" },
                                    React.createElement(
                                        "button",
                                        { onClick: function () {
                                                return handleRemoveItem(item.id);
                                            }, className: "text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" },
                                        React.createElement("i", { className: "fa-solid fa-trash-can text-base" })
                                    )
                                )
                            );
                        }),
                        isEditing && React.createElement(
                            "tr",
                            { className: "print:hidden" },
                            React.createElement(
                                "td",
                                { colSpan: 4, className: "p-2 border-b border-black" },
                                React.createElement(
                                    "button",
                                    { onClick: handleAddItem, className: "flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:opacity-70" },
                                    React.createElement("i", { className: "fa-solid fa-plus text-xs" }),
                                    " Añadir Fila"
                                )
                            )
                        ),
                        React.createElement(
                            "tr",
                            { className: "font-bold border-b-2 border-black" },
                            React.createElement(
                                "td",
                                { colSpan: 2, className: "border-r border-black p-2 text-right" },
                                "Total General"
                            ),
                            React.createElement(
                                "td",
                                { className: "p-2 border-r border-black text-right" },
                                formatCurrency(total)
                            ),
                            isEditing && React.createElement("td", { className: "print:hidden border-none" })
                        )
                    )
                ),
                React.createElement(
                    "p",
                    { className: "text-right text-xs mt-1 italic" },
                    "Valor no incluye IVA"
                )
            ),
            React.createElement(
                "div",
                { className: "px-16 pb-12 text-sm space-y-6" },
                React.createElement(
                    "div",
                    null,
                    React.createElement(
                        "h3",
                        { className: "font-bold mb-1" },
                        "Incluye:"
                    ),
                    React.createElement(
                        "ul",
                        { className: "list-inside" },
                        data.conditions.includes.map(function (cond, idx) {
                            return React.createElement(
                                "li",
                                { key: idx, className: "flex items-start gap-1 group" },
                                React.createElement(
                                    "span",
                                    null,
                                    "*"
                                ),
                                React.createElement(AutoResizeTextarea, { value: cond, onChange: function (e) {
                                        return handleListChange('includes', idx, e.target.value);
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline " + (!isEditing && 'pointer-events-none') }),
                                isEditing && React.createElement(
                                    "button",
                                    { onClick: function () {
                                            return handleListRemove('includes', idx);
                                        }, className: "text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100" },
                                    React.createElement("i", { className: "fa-solid fa-xmark text-xs" })
                                )
                            );
                        })
                    ),
                    isEditing && React.createElement(
                        "button",
                        { onClick: function () {
                                return handleListAdd('includes');
                            }, className: "mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden" },
                        React.createElement("i", { className: "fa-solid fa-plus text-xs" }),
                        " Añadir viñeta"
                    )
                ),
                React.createElement(
                    "div",
                    null,
                    React.createElement(
                        "h3",
                        { className: "font-bold mb-1" },
                        "TIEMPOS DE EJECUCIÓN:"
                    ),
                    React.createElement(
                        "ul",
                        { className: "list-inside" },
                        data.conditions.times.map(function (cond, idx) {
                            return React.createElement(
                                "li",
                                { key: idx, className: "flex items-start gap-1 group" },
                                React.createElement(AutoResizeTextarea, { value: cond, onChange: function (e) {
                                        return handleListChange('times', idx, e.target.value);
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline " + (!isEditing && 'pointer-events-none') }),
                                isEditing && React.createElement(
                                    "button",
                                    { onClick: function () {
                                            return handleListRemove('times', idx);
                                        }, className: "text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100" },
                                    React.createElement("i", { className: "fa-solid fa-xmark text-xs" })
                                )
                            );
                        })
                    ),
                    isEditing && React.createElement(
                        "button",
                        { onClick: function () {
                                return handleListAdd('times');
                            }, className: "mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden" },
                        React.createElement("i", { className: "fa-solid fa-plus text-xs" }),
                        " Añadir viñeta"
                    )
                ),
                React.createElement(
                    "div",
                    null,
                    React.createElement(
                        "h3",
                        { className: "font-bold mb-1" },
                        "GARANTÍA:"
                    ),
                    React.createElement(
                        "ul",
                        { className: "list-inside" },
                        data.conditions.warranty.map(function (cond, idx) {
                            return React.createElement(
                                "li",
                                { key: idx, className: "flex items-start gap-1 group" },
                                React.createElement(AutoResizeTextarea, { value: cond, onChange: function (e) {
                                        return handleListChange('warranty', idx, e.target.value);
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline " + (!isEditing && 'pointer-events-none') }),
                                isEditing && React.createElement(
                                    "button",
                                    { onClick: function () {
                                            return handleListRemove('warranty', idx);
                                        }, className: "text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100" },
                                    React.createElement("i", { className: "fa-solid fa-xmark text-xs" })
                                )
                            );
                        })
                    ),
                    isEditing && React.createElement(
                        "button",
                        { onClick: function () {
                                return handleListAdd('warranty');
                            }, className: "mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden" },
                        React.createElement("i", { className: "fa-solid fa-plus text-xs" }),
                        " Añadir viñeta"
                    )
                ),
                React.createElement(
                    "div",
                    null,
                    React.createElement(
                        "h3",
                        { className: "font-bold mb-1" },
                        "CONDICIONES DE PAGO:"
                    ),
                    React.createElement(
                        "ul",
                        { className: "list-inside" },
                        data.conditions.payments.map(function (cond, idx) {
                            return React.createElement(
                                "li",
                                { key: idx, className: "flex items-start gap-1 group" },
                                React.createElement(
                                    "span",
                                    null,
                                    "*"
                                ),
                                React.createElement(AutoResizeTextarea, { value: cond, onChange: function (e) {
                                        return handleListChange('payments', idx, e.target.value);
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline " + (!isEditing && 'pointer-events-none') }),
                                isEditing && React.createElement(
                                    "button",
                                    { onClick: function () {
                                            return handleListRemove('payments', idx);
                                        }, className: "text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100" },
                                    React.createElement("i", { className: "fa-solid fa-xmark text-xs" })
                                )
                            );
                        })
                    ),
                    isEditing && React.createElement(
                        "button",
                        { onClick: function () {
                                return handleListAdd('payments');
                            }, className: "mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden" },
                        React.createElement("i", { className: "fa-solid fa-plus text-xs" }),
                        " Añadir viñeta"
                    )
                ),
                React.createElement(
                    "div",
                    null,
                    React.createElement(
                        "h3",
                        { className: "font-bold mb-1" },
                        "DATOS PARA TRANSFERENCIAS:"
                    ),
                    React.createElement(
                        "ul",
                        { className: "list-inside" },
                        data.banks.map(function (b, idx) {
                            return React.createElement(
                                "li",
                                { key: idx, className: "flex items-start gap-1 group" },
                                React.createElement(AutoResizeTextarea, { value: b, onChange: function (e) {
                                        var nb = [].concat(_toConsumableArray(data.banks));nb[idx] = e.target.value;setData(_extends({}, data, { banks: nb }));
                                    }, className: "w-full bg-transparent border-0 border-b border-transparent focus:border-slate-200 p-0 inline uppercase " + (!isEditing && 'pointer-events-none') }),
                                isEditing && React.createElement(
                                    "button",
                                    { onClick: function () {
                                            var nb = [].concat(_toConsumableArray(data.banks));nb.splice(idx, 1);setData(_extends({}, data, { banks: nb }));
                                        }, className: "text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100" },
                                    React.createElement("i", { className: "fa-solid fa-xmark text-xs" })
                                )
                            );
                        })
                    ),
                    isEditing && React.createElement(
                        "button",
                        { onClick: function () {
                                return setData(_extends({}, data, { banks: [].concat(_toConsumableArray(data.banks), ["NUEVA CUENTA"]) }));
                            }, className: "mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-[var(--primary)] print:hidden" },
                        React.createElement("i", { className: "fa-solid fa-plus text-xs" }),
                        " Añadir banco"
                    )
                )
            ),
            React.createElement(
                "div",
                { className: "px-16 pb-20 pt-16 flex justify-between items-end text-sm" },
                React.createElement(
                    "div",
                    { className: "leading-snug w-64" },
                    React.createElement(
                        "div",
                        { className: "flex flex-col" },
                        React.createElement(
                            "span",
                            { className: "font-bold" },
                            "Correo contacto:"
                        ),
                        React.createElement("input", { type: "text", value: data.footerEmail, onChange: function (e) {
                                return setData(_extends({}, data, { footerEmail: e.target.value }));
                            }, className: "bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 w-full " + (!isEditing && 'pointer-events-none') })
                    ),
                    React.createElement(
                        "div",
                        { className: "flex flex-col mt-1" },
                        React.createElement(
                            "span",
                            { className: "font-bold" },
                            "Celular:"
                        ),
                        React.createElement("input", { type: "text", value: data.footerPhone, onChange: function (e) {
                                return setData(_extends({}, data, { footerPhone: e.target.value }));
                            }, className: "bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 w-full " + (!isEditing && 'pointer-events-none') })
                    )
                ),
                React.createElement(
                    "div",
                    { className: "text-center w-64 flex flex-col items-center" },
                    React.createElement(
                        "p",
                        { className: "mb-4" },
                        "Atentamente,"
                    ),
                    React.createElement("input", { type: "text", value: data.signatureCompany, onChange: function (e) {
                            return setData(_extends({}, data, { signatureCompany: e.target.value }));
                        }, className: "font-bold bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-center w-full " + (!isEditing && 'pointer-events-none') }),
                    React.createElement("input", { type: "text", value: data.signatureName, onChange: function (e) {
                            return setData(_extends({}, data, { signatureName: e.target.value }));
                        }, className: "font-bold bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-center w-full " + (!isEditing && 'pointer-events-none') }),
                    React.createElement("input", { type: "text", value: data.signatureRole, onChange: function (e) {
                            return setData(_extends({}, data, { signatureRole: e.target.value }));
                        }, className: "bg-transparent border-0 border-b border-transparent focus:border-slate-300 p-0 text-center w-full " + (!isEditing && 'pointer-events-none') })
                )
            )
        ),
        React.createElement("style", { dangerouslySetInnerHTML: {
                __html: "\n        @media print {\n          body * { visibility: hidden !important; }\n          #quotesSection, #quotesSection *, #quote-generator-root, #quote-generator-root * { visibility: visible !important; }\n          #quotesSection { position: absolute; left: 0; top: 0; width: 100% !important; background: white !important; padding: 0 !important; }\n          .print\\:hidden { display: none !important; }\n          @page { margin: 1.5cm; }\n        }\n      " } })
    );
}

var root = ReactDOM.createRoot(document.getElementById('quote-generator-root'));
root.render(React.createElement(QuoteGenerator, null));
/* Floting Actions */ /* A4 Paper Container */ /* Header - Matches Excel */ /* Date and Quote Number */ /* Client Details */ /* Intro Message */ /* Economic Proposal Table */ /* Totals */ /* Conditions and Terms */ /* Section: Incluye */ /* Section: Tiempos */ /* Section: Garantía */ /* Section: Pago */ /* Section: Bancos */ /* Footer info & Signature */
