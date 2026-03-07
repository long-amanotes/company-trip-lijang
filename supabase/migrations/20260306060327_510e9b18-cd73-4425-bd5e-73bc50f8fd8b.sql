
ALTER TABLE public.qa_questions ADD CONSTRAINT qa_questions_author_id_profiles_fkey FOREIGN KEY (author_id) REFERENCES public.profiles(id);
ALTER TABLE public.qa_replies ADD CONSTRAINT qa_replies_author_id_profiles_fkey FOREIGN KEY (author_id) REFERENCES public.profiles(id);
ALTER TABLE public.qa_likes ADD CONSTRAINT qa_likes_user_id_profiles_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id);
ALTER TABLE public.qa_poll_votes ADD CONSTRAINT qa_poll_votes_user_id_profiles_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id);
ALTER TABLE public.qa_polls ADD CONSTRAINT qa_polls_created_by_profiles_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id);
NOTIFY pgrst, 'reload schema';
