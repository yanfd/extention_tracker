import React, { useState } from 'react';
import { X } from 'lucide-react';
import '@/index.css'; // Make sure tailwind classes are detected

interface ModalProps {
    screenshotUrl: string;
    onClose: () => void;
    onSubmit: (data: { title: string; description: string; project: string }) => void;
}

export const Modal: React.FC<ModalProps> = ({ screenshotUrl, onClose, onSubmit }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [project, setProject] = useState(window.location.hostname);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({ title, description, project });
    };

    return (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4 font-sans text-base antialiased text-slate-900 pointer-events-auto">
            <div className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-slate-900/5 dark:bg-slate-900 dark:text-slate-100">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    <h3 className="font-semibold">Report Issue</h3>
                    <button onClick={onClose} className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit} className="p-4 space-y-4">

                    {/* Screenshot Preview */}
                    <div className="relative aspect-video w-full overflow-hidden rounded border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                        <img src={screenshotUrl} alt="Screenshot" className="h-full w-full object-contain" />
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-medium">Title</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:ring-offset-slate-950 dark:focus:ring-slate-800"
                            placeholder="Brief summary of the issue"
                        />
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-medium">Description</label>
                        <textarea
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="min-h-[80px] w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:ring-offset-slate-950 dark:focus:ring-slate-800"
                            placeholder="Steps to reproduce, expected behavior..."
                        />
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-medium">Project</label>
                        <input
                            type="text"
                            value={project}
                            onChange={(e) => setProject(e.target.value)}
                            className="w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:ring-offset-slate-950 dark:focus:ring-slate-800"
                        />
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900/90 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-50/90"
                        >
                            Save Issue
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};
