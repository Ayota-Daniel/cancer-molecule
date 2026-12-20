import { Navigate, Route, Routes } from 'react-router';
import { CoursePage } from './engine/CoursePage.tsx';

/*
 * Every course URL goes to CoursePage, which redirects incomplete or wrong URLs
 * to the nearest valid step. Canonical form: /:locale/:chapterId/:lessonId/:step.
 */
export function App() {
  return (
    <Routes>
      <Route path="/" element={<CoursePage />} />
      <Route path="/:locale" element={<CoursePage />} />
      <Route path="/:locale/:chapterId" element={<CoursePage />} />
      <Route path="/:locale/:chapterId/:lessonId" element={<CoursePage />} />
      <Route path="/:locale/:chapterId/:lessonId/:step" element={<CoursePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
