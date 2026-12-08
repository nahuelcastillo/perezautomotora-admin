'use client';

import { useState } from 'react';
import Link from 'next/link';

interface CarData {
	marca: string;
	modelo: string;
	año: number;
	precio: number;
	moneda: string;
	descripcion: string;
	kilometraje: number;
	cilindrada: number;
	deuda: string;
	stock: number;
	color: string;
	estado: string;
	version: string;
}

interface CreateResponse {
	message: string;
	autoId: string;
	fotoCount: number;
}

interface ErrorResponse {
	message: string;
}

export default function UploadPage() {
	const [carData, setCarData] = useState<CarData>({
		marca: '',
		modelo: '',
		año: new Date().getFullYear(),
		precio: 0,
		moneda: 'USD',
		descripcion: '',
		kilometraje: 0,
		cilindrada: 0,
		deuda: 'sin deuda',
		stock: 1,
		color: '',
		estado: 'nuevo',
		version: '',
	});

	const [files, setFiles] = useState<File[]>([]);
	const [previews, setPreviews] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [message, setMessage] = useState('');
	const [showSuccessModal, setShowSuccessModal] = useState(false);
	const [uploadedAutoId, setUploadedAutoId] = useState('');

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
	) => {
		const { name, value, type } = e.target as any;
		setCarData(prev => ({
			...prev,
			[name]: name === 'año' || name === 'precio' || name === 'kilometraje' || name === 'cilindrada' || name === 'stock'
				? Number(value)
				: value,
		}));
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const fileArray = Array.from(e.target.files);
			setFiles(fileArray);
			
			// Crear previsualizaciones
			const previewUrls = fileArray.map(file => URL.createObjectURL(file));
			setPreviews(previewUrls);
		}
	};

	const handleRemoveImage = (index: number) => {
		setFiles(prev => prev.filter((_, i) => i !== index));
		setPreviews(prev => {
			const newPreviews = prev.filter((_, i) => i !== index);
			// Limpiar URL de objeto para liberar memoria
			URL.revokeObjectURL(prev[index]);
			return newPreviews;
		});
	};

	const handleContinueUploading = () => {
		setShowSuccessModal(false);
	};

	const handleGoToStock = () => {
		window.location.href = '/stock';
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setMessage('');

		try {
			// Crear FormData con los datos del auto y las fotos
			const formData = new FormData();
			formData.append('carData', JSON.stringify(carData));

			// Agregar archivos
			files.forEach((file, index) => {
				formData.append(`foto${index}`, file);
			});

			const response = await fetch('/api/autos/create', {
				method: 'POST',
				body: formData,
			});

			const result = (await response.json()) as CreateResponse | ErrorResponse;

			if (response.ok) {
				const data = result as CreateResponse;
				setUploadedAutoId(data.autoId);
				setShowSuccessModal(true);
				setCarData({
					marca: '',
					modelo: '',
					año: new Date().getFullYear(),
					precio: 0,
					moneda: 'USD',
					descripcion: '',
					kilometraje: 0,
					cilindrada: 0,
					deuda: 'sin deuda',
					stock: 1,
					color: '',
					estado: 'nuevo',
					version: '',
				});
				setFiles([]);
				setPreviews([]);
			} else {
				const error = result as ErrorResponse;
				setMessage(`❌ Error: ${error.message}`);
			}
		} catch (error) {
			setMessage(`❌ Error al subir: ${error}`);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<>
			{/* Modal de Éxito */}
			{showSuccessModal && (
				<div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
					<div className="bg-white rounded-lg shadow-2xl p-8 max-w-sm mx-4 animate-in">
						<div className="text-center">
							<div className="flex justify-center mb-4">
								<div className="rounded-full bg-green-100 p-3">
									<svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
										<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
									</svg>
								</div>
							</div>
							<h2 className="text-2xl font-bold text-gray-900 mb-2">
								¡Auto Subido Exitosamente!
							</h2>
							
							<div className="flex flex-col gap-3">
								<button
									onClick={handleContinueUploading}
									className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-colors"
								>
									Seguir Subiendo Autos
								</button>
								<button
									onClick={handleGoToStock}
									className="w-full px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
								>
									<span>📋</span> Ir al Stock
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			<header className="w-full bg-white shadow-sm border-b">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
					<h1 className="text-3xl font-bold text-gray-900">
						Perez Automotora - Administración
					</h1>
					<div className="flex gap-3">
						<Link href="/" className="px-6 py-2 bg-black hover:bg-gray-900 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
							<span>⬅️</span> Inicio
						</Link>
						<Link href="/stock" className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
							<span>📋</span> Stock
						</Link>
					</div>
				</div>
			</header>

			<main className="flex-1 py-6">
				<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
					<form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8">
						<div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
							{/* Marca */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Marca
								</label>
								<input
									type="text"
									name="marca"
									value={carData.marca}
									onChange={handleInputChange}
									required
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: Toyota"
								/>
							</div>

							{/* Modelo */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Modelo
								</label>
								<input
									type="text"
									name="modelo"
									value={carData.modelo}
									onChange={handleInputChange}
									required
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: Corolla"
								/>
							</div>

							{/* Año */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Año
								</label>
								<input
									type="number"
									name="año"
									value={carData.año}
									onChange={handleInputChange}
									required
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: 2023"
								/>
							</div>

							{/* Kilometraje */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Kilometraje
								</label>
								<input
									type="number"
									name="kilometraje"
									value={carData.kilometraje}
									onChange={handleInputChange}
									step="100"
									required
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: 50000"
								/>
							</div>
						</div>

						{/* Segunda fila: Precio y Cilindrada */}
						<div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
							{/* Precio */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Precio
								</label>
								<input
									type="number"
									name="precio"
									value={carData.precio}
									onChange={handleInputChange}
									step="100"
									required
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: 25000"
								/>
							</div>

							{/* Moneda */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Moneda
								</label>
								<select
									name="moneda"
									value={carData.moneda}
									onChange={handleInputChange}
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
								>
									<option value="USD">🇺🇸 (USD)</option>
									<option value="UYU">🇺🇾 (UYU)</option>
								</select>
							</div>

							{/* Cilindrada */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Cilindrada (cc)
								</label>
								<input
									type="number"
									name="cilindrada"
									value={carData.cilindrada}
									onChange={handleInputChange}
									step="0.1"
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: 1.8"
								/>
							</div>

			{/* Deuda */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Deuda
								</label>
								<select
									name="deuda"
									value={carData.deuda}
									onChange={handleInputChange}
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
								>
									<option value="sin deuda">Sin deuda</option>
									<option value="con deuda">Con deuda</option>
								</select>
							</div>
						</div>

					{/* Tercera fila: Color, Estado, Versión */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
						{/* Color */}
						<div>
							<label className="block text-base font-bold text-gray-900 mb-2">
								Color
							</label>
							<input
								type="text"
								name="color"
								value={carData.color}
								onChange={handleInputChange}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
								placeholder="Ej: Negro"
							/>
						</div>

						{/* Estado */}
						<div>
							<label className="block text-base font-bold text-gray-900 mb-2">
								Estado
							</label>
							<select
								name="estado"
								value={carData.estado}
								onChange={handleInputChange}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
							>
								<option value="nuevo">Nuevo</option>
								<option value="semi-nuevo">Semi Nuevo</option>
								<option value="usado">Usado</option>
							</select>
						</div>

						{/* Versión */}
						<div>
							<label className="block text-base font-bold text-gray-900 mb-2">
								Versión
							</label>
							<input
								type="text"
								name="version"
								value={carData.version}
								onChange={handleInputChange}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
								placeholder="Ej: XLE"
							/>
						</div>
					</div>

					{/* Cuarta fila: Stock (solo habilitado si estado es "nuevo") */}
					{carData.estado === 'nuevo' && (
						<div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Stock
								</label>
								<input
									type="number"
									name="stock"
									value={carData.stock}
									onChange={handleInputChange}
									min="1"
									required
									className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
									placeholder="Ej: 1"
								/>
							</div>
						</div>
					)}

					{/* Descripción y Fotos en una fila */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
						{/* Descripción */}
						<div>
							<label className="block text-base font-bold text-gray-900 mb-2">
								Descripción
							</label>
							<textarea
								name="descripcion"
								value={carData.descripcion}
								onChange={handleInputChange}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
								placeholder="Detalles adicionales..."
								rows={5}
							/>
						</div>

						{/* Fotos */}
							<div>
								<label className="block text-base font-bold text-gray-900 mb-2">
									Fotos del Auto
								</label>
								<div className="relative">
									<input
										id="file-upload"
										type="file"
										multiple
										accept="image/*"
										onChange={handleFileChange}
										className="hidden"
									/>
									<label
										htmlFor="file-upload"
										className="flex flex-col items-center justify-center w-full px-6 py-8 border-2 border-dashed border-blue-500 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors bg-blue-50"
									>
										<svg className="w-10 h-10 text-blue-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
										</svg>
										<span className="text-blue-600 font-semibold text-base">Seleccionar fotos</span>
										<span className="text-sm text-gray-500 mt-1">o arrastra aquí</span>
									</label>
								</div>
								{files.length > 0 && (
									<div className="mt-4">
										<p className="text-sm font-semibold text-blue-700 mb-3">
											✓ {files.length} imagen(es) seleccionada(s)
										</p>
										<div className="grid grid-cols-2 md:grid-cols-3 gap-3">
											{previews.map((preview, index) => (
												<div key={index} className="relative group">
													<img
														src={preview}
														alt={`Preview ${index + 1}`}
														className="w-full h-24 object-cover rounded-lg border border-blue-200 cursor-pointer"
														onClick={() => handleRemoveImage(index)}
													/>
													<button
														type="button"
														onClick={() => handleRemoveImage(index)}
														className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
														title="Eliminar imagen"
													>
														<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
															<path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
														</svg>
													</button>
												</div>
											))}
										</div>
									</div>
								)}
							</div>
						</div>

						{/* Mensaje */}
						{message && (
							<div className="mb-6 p-4 bg-gray-50 border border-gray-300 rounded-lg text-base">
								{message}
							</div>
						)}

						{/* Botón Submit */}
						<button
							type="submit"
							disabled={isLoading}
							className="w-full px-8 py-3 bg-blue-500 text-white font-bold text-lg rounded-lg hover:bg-blue-600 disabled:bg-gray-400 transition-colors"
						>
							{isLoading ? 'Subiendo...' : 'Subir Auto'}
						</button>
					</form>
				</div>
			</main>
		</>
	);
}
