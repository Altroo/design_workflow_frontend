'use client';

import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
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
			{preview && (
				<Dialog open onClose={closePdf} fullWidth maxWidth="lg" slotProps={{ paper: { sx: { height: '90dvh' } } }}>
					<PdfPreviewContent {...preview} onClose={closePdf} />
				</Dialog>
			)}
		</PdfPreviewContext.Provider>
	);
};

const PdfPreviewContent = ({ blob, filename, onClose }: { blob: Blob; filename: string; onClose: () => void }) => {
	const { t } = useContext(LanguageContext);
	const frame = useRef<HTMLIFrameElement>(null);
	const download = useRef<HTMLAnchorElement>(null);

	useEffect(() => {
		const pdf = blob.type === 'application/pdf' ? blob : blob.slice(0, blob.size, 'application/pdf');
		const url = URL.createObjectURL(pdf);
		frame.current?.setAttribute('src', url);
		download.current?.setAttribute('href', url);
		return () => URL.revokeObjectURL(url);
	}, [blob]);

	return (
		<>
			<DialogTitle>{t.pdf.previewTitle}</DialogTitle>
			<DialogContent dividers sx={{ display: 'flex', p: 0 }}>
				{navigator.pdfViewerEnabled === false ? (
					<Typography sx={{ p: 2 }}>{t.pdf.previewUnavailable}</Typography>
				) : (
					<Box component="iframe" ref={frame} title={t.pdf.previewTitle} sx={{ flex: 1, minWidth: 0, border: 0 }} />
				)}
			</DialogContent>
			<DialogActions>
				<Button component="a" ref={download} download={filename}>
					{t.pdf.download}
				</Button>
				<Button onClick={onClose} autoFocus>
					{t.common.close}
				</Button>
			</DialogActions>
		</>
	);
};
