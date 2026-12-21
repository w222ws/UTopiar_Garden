import { clsx, type ClassValue } from 'clsx';

/**
 * Склеює класи з умовами: cn('px-4', open && 'opacity-100').
 * Без tailwind-merge (−27 КБ JS): конфліктні класи (opacity-0 + opacity-100)
 * не передаємо разом, а пишемо через тернарник.
 */
export const cn = (...inputs: ClassValue[]) => clsx(inputs);
