import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, INITIAL_PRODUCTS } from '../data/storeData';
import { CollectionName, Product } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProductEditorModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit';
  initialProduct?: Product | null;
  onClose: () => void;
  onSave: (data: Omit<Product, 'id'>) => void;
}

const PRESET_IMAGES = INITIAL_PRODUCTS.map((p) => ({
  id: p.id,
  label: p.name,
  url: p.image,
}));

export function ProductEditorModal({
  isOpen,
  mode,
  initialProduct,
  onClose,
  onSave,
}: ProductEditorModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [teName, setTeName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [collection, setCollection] = useState<Exclude<CollectionName, 'All'>>('Recently Added');
  const [unit, setUnit] = useState('1 kg');
  const [mrp, setMrp] = useState('120');
  const [price, setPrice] = useState('105');
  const [stock, setStock] = useState('25');
  const [image, setImage] = useState('');
  const [imageTab, setImageTab] = useState<'upload' | 'url' | 'gallery'>('upload');
  const [imageError, setImageError] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setImageError('');
    setUploadedFileName('');
    if (mode === 'edit' && initialProduct) {
      setName(initialProduct.name);
      setTeName(initialProduct.teName);
      setBrand(initialProduct.brand);
      setCategory(initialProduct.category);
      setCollection(initialProduct.collection);
      setUnit(initialProduct.unit);
      setMrp(String(initialProduct.mrp));
      setPrice(String(initialProduct.price));
      setStock(String(initialProduct.stock));
      setImage(initialProduct.image);
      setImageTab(initialProduct.image.startsWith('data:') ? 'upload' : 'url');
    } else {
      setName('');
      setTeName('');
      setBrand('Nagaa Fresh');
      setCategory(CATEGORIES[0].id);
      setCollection('Recently Added');
      setUnit('1 kg');
      setMrp('120');
      setPrice('105');
      setStock('25');
      setImage(INITIAL_PRODUCTS[0]?.image || '');
      setImageTab('upload');
    }
  }, [isOpen, mode, initialProduct]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError('');

    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (PNG, JPG, WebP, etc.).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image file must be under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setUploadedFileName(file.name);
      } else {
        setImageError('Could not read the selected image file.');
      }
    };
    reader.onerror = () => {
      setImageError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedMrp = Math.max(1, Number(mrp) || 100);
    const parsedPrice = Math.max(1, Number(price) || 90);
    const parsedStock = Math.max(0, Number(stock) || 0);

    onSave({
      name: name.trim(),
      teName: teName.trim() || name.trim(),
      brand: brand.trim() || 'Nagaa Fresh',
      category,
      collection,
      unit: unit.trim() || '1 kg',
      mrp: parsedMrp,
      price: parsedPrice,
      stock: parsedStock,
      image: image.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-editor-title"
    >
      <div className="fixed inset-0 bg-light-on-surface/40" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative my-auto w-full max-w-2xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h2 id="product-editor-title" className="font-headline text-headline-md text-light-on-surface">
              {mode === 'edit' ? 'Edit Store Product' : 'Add New Store Product'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {mode === 'edit'
                ? 'Update product details, pricing, stock, or insert a new photo'
                : 'Create a catalog item with photo upload, URL, or preset image'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="w-9 h-9 rounded-full bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Image Insert & Preview Section */}
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                add_photo_alternate
              </span>
              Product Image Insert Options
            </span>
            {image && (
              <button
                type="button"
                onClick={() => {
                  setImage('');
                  setUploadedFileName('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="font-label text-label-md text-light-error hover:underline"
              >
                Remove Image
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-gutter-md items-start">
            <div className="w-28 h-28 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shrink-0">
              <ResilientImage
                src={image}
                alt={name || 'Product preview'}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 w-full flex flex-col gap-gutter-sm">
              {/* Image Source Tabs */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setImageTab('upload')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                    imageTab === 'upload'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    upload_file
                  </span>
                  Upload Image
                </button>
                <button
                  type="button"
                  onClick={() => setImageTab('url')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                    imageTab === 'url'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    link
                  </span>
                  Image URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageTab('gallery')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                    imageTab === 'gallery'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    photo_library
                  </span>
                  Store Presets
                </button>
              </div>

              {imageTab === 'upload' && (
                <div className="flex flex-col gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="product-image-upload"
                  />
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <label
                      htmlFor="product-image-upload"
                      className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant font-label text-label-md transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        cloud_upload
                      </span>
                      Choose Image from Device
                    </label>
                    <span className="font-body text-label-md text-light-on-surface-variant truncate max-w-[220px]">
                      {uploadedFileName
                        ? uploadedFileName
                        : image.startsWith('data:')
                          ? 'Custom uploaded image active'
                          : 'PNG, JPG, or WebP up to 5 MB'}
                    </span>
                  </div>
                </div>
              )}

              {imageTab === 'url' && (
                <div className="flex flex-col gap-1">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Paste Image URL
                    </span>
                    <input
                      type="url"
                      value={image.startsWith('data:') ? '' : image}
                      onChange={(e) => {
                        setImageError('');
                        setUploadedFileName('');
                        setImage(e.target.value);
                      }}
                      placeholder="https://example.com/product-photo.jpg"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  {image.startsWith('data:') && (
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Currently using an uploaded local file. Paste a URL above to replace it.
                    </span>
                  )}
                </div>
              )}

              {imageTab === 'gallery' && (
                <div className="flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((preset) => {
                    const selected = image === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        title={preset.label}
                        onClick={() => {
                          setImageError('');
                          setUploadedFileName('');
                          setImage(preset.url);
                        }}
                        className={`w-12 h-12 rounded-md overflow-hidden border-2 transition-all duration-state-change ${
                          selected
                            ? 'border-light-primary ring-2 ring-light-primary/30'
                            : 'border-light-outline-variant hover:border-light-primary/60'
                        }`}
                      >
                        <ResilientImage
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {imageError && (
                <p className="font-label text-label-md text-light-error" role="alert">
                  {imageError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Product Details Form Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Product Name (English) *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Jaggery Block"
              className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Product Name (Telugu)</span>
            <input
              type="text"
              value={teName}
              onChange={(e) => setTeName(e.target.value)}
              placeholder="e.g. ఆర్గానిక్ బెల్లం"
              className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Brand</span>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Nagaa Fresh"
              className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Pack Unit</span>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="1 kg"
              className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Collection</span>
            <select
              value={collection}
              onChange={(e) => setCollection(e.target.value as Exclude<CollectionName, 'All'>)}
              className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
            >
              <option value="Popular Products">Popular Products</option>
              <option value="Best Sellers">Best Sellers</option>
              <option value="Special Offers">Special Offers</option>
              <option value="Recently Added">Recently Added</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">MRP (₹)</span>
            <input
              type="number"
              min={1}
              required
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Sale Price (₹)</span>
            <input
              type="number"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Stock Qty</span>
            <input
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            {mode === 'edit' ? 'Save Product Changes' : 'Add Product to Store'}
          </button>
        </div>
      </form>
    </div>
  );
}
