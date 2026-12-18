'use client';

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { LanguageContext } from '@/contexts/languageContext';

type OpenPdf = (blob: Blob, filename?: string) => void;

const PdfPreviewContext = createContext<OpenPdf>(() => {
	throw new Error('PdfPreviewProvider is required');
});

export const usePdfPreview = () => useContext(PdfPreviewContext);

export const PdfPreviewProvider = ({ children }: { children: ReactNode }) => {
	const [preview, setPreview] = useState<{ blob: Blob; filename: string } | null>(null);
	const openPdf = useCallback<OpenPdf>((blob, filename = 'document.pdf') => {
		setPreview({ blob, filename });
	}, []);
	const closePdf = () => setPreview(null);

	return (
		<PdfPreviewContext.Provider value={openPdf}>
			{children}
			{preview && <PdfPreviewDialog {...preview} onClose={closePdf} />}
		</PdfPreviewContext.Provider>
	);
};

const PdfPreviewDialog = ({ blob, filename, onClose }: { blob: Blob; filename: string; onClose: () => void }) => {
	const { t } = useContext(LanguageContext);
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const frame = useRef<HTMLIFrameElement>(null);
	const download = useRef<HTMLAnchorElement>(null);

	useEffect(() => {
		const element = dialog.current;
		element?.showModal();
		return () => element?.close();
	}, []);

	useEffect(() => {
		const pdf = blob.type === 'application/pdf' ? blob : blob.slice(0, blob.size, 'application/pdf');
		const url = URL.createObjectURL(pdf);
		frame.current?.setAttribute('src', url);
		download.current?.setAttribute('href', url);
		return () => URL.revokeObjectURL(url);
	}, [blob]);

	return (
		<dialog
			ref={dialog}
			aria-labelledby={titleId}
			className="app-card m-auto h-[90dvh] w-[calc(100%_-_2rem)] max-w-6xl overflow-hidden border border-(--line) bg-(--surface) text-(--ink) backdrop:bg-black/50"
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
		>
			<div className="flex h-full flex-col">
				<h2 id={titleId} className="border-b border-(--line) px-4 py-3 text-base font-semibold">
					{t.pdf.previewTitle}
				</h2>
				{navigator.pdfViewerEnabled === false ? (
					<p className="flex-1 p-4">{t.pdf.previewUnavailable}</p>
				) : (
					<iframe ref={frame} title={t.pdf.previewTitle} className="block min-h-0 w-full flex-1 border-0" />
				)}
				<footer className="flex flex-wrap justify-end gap-2 border-t border-(--line) px-4 py-3">
					<a ref={download} download={filename} className="app-button app-button-secondary">
						{t.pdf.download}
					</a>
					<button type="button" className="app-button" onClick={onClose} autoFocus>
						{t.common.close}
					</button>
				</footer>
			</div>
		</dialog>
	);
};
