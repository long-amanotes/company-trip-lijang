
-- Q&A Questions
CREATE TABLE public.qa_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_anonymous boolean NOT NULL DEFAULT false,
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.qa_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read questions" ON public.qa_questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert own questions" ON public.qa_questions FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid());
CREATE POLICY "Users can delete own questions" ON public.qa_questions FOR DELETE TO authenticated USING (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update questions" ON public.qa_questions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Q&A Replies
CREATE TABLE public.qa_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.qa_questions(id) ON DELETE CASCADE,
  parent_reply_id uuid REFERENCES public.qa_replies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.qa_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read replies" ON public.qa_replies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert own replies" ON public.qa_replies FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid());
CREATE POLICY "Users can delete own replies" ON public.qa_replies FOR DELETE TO authenticated USING (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Q&A Likes
CREATE TABLE public.qa_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.qa_questions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(question_id, user_id)
);
ALTER TABLE public.qa_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read likes" ON public.qa_likes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert own likes" ON public.qa_likes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own likes" ON public.qa_likes FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Q&A Polls
CREATE TABLE public.qa_polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.qa_polls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read polls" ON public.qa_polls FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can insert polls" ON public.qa_polls FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete polls" ON public.qa_polls FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Q&A Poll Options
CREATE TABLE public.qa_poll_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.qa_polls(id) ON DELETE CASCADE,
  text text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);
ALTER TABLE public.qa_poll_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read poll options" ON public.qa_poll_options FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can insert poll options" ON public.qa_poll_options FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete poll options" ON public.qa_poll_options FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Q&A Poll Votes
CREATE TABLE public.qa_poll_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_option_id uuid NOT NULL REFERENCES public.qa_poll_options(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(poll_option_id, user_id)
);
ALTER TABLE public.qa_poll_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read poll votes" ON public.qa_poll_votes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert own votes" ON public.qa_poll_votes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own votes" ON public.qa_poll_votes FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Trigger: enforce one vote per poll per user
CREATE OR REPLACE FUNCTION public.enforce_one_vote_per_poll()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.qa_poll_votes v
    JOIN public.qa_poll_options o ON o.id = v.poll_option_id
    JOIN public.qa_poll_options new_o ON new_o.id = NEW.poll_option_id
    WHERE v.user_id = NEW.user_id
      AND o.poll_id = new_o.poll_id
  ) THEN
    RAISE EXCEPTION 'User has already voted in this poll';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_one_vote_per_poll
  BEFORE INSERT ON public.qa_poll_votes
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_one_vote_per_poll();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.qa_questions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.qa_replies;
ALTER PUBLICATION supabase_realtime ADD TABLE public.qa_likes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.qa_poll_votes;

-- Also need profiles readable by all authenticated for Q&A display names
CREATE POLICY "Authenticated can read all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
