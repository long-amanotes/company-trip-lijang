import { PlusCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { AdminPostForm } from "@/modules/admin/posts/AdminPostForm";
import { AdminPostMediaManager } from "@/modules/admin/posts/AdminPostMediaManager";
import { AdminEditorWorkspace } from "@/modules/admin/shared/AdminEditorWorkspace";
import { PostCard } from "@/modules/posts/components/PostCard";
import { useAdminPostMutations, useAdminPosts } from "@/modules/posts/hooks/usePosts";
import { buildPreviewPost } from "@/modules/posts/lib/postMappers";
import type { FeedPost, PostFormValues, PostStatus, PostType } from "@/modules/posts/types/post.types";

const EMPTY_FORM: PostFormValues = {
  postType: "normal",
  title: "",
  content: "",
  contentRichText: null,
  contentFormat: "plain_text",
  announcementSeverity: "info",
  visibility: "authenticated",
  isPinned: false,
  pinPriority: 0,
  publicPreviewEnabled: false,
  authorEmail: "",
  preserveOriginalAuthor: false,
  status: "published",
  publishedAt: ""
};

function toDateTimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 16);
}

function toFormValues(post: FeedPost): PostFormValues {
  return {
    id: post.id,
    postType: post.postType,
    title: post.title ?? "",
    content: post.content,
    contentRichText: post.contentRichText,
    contentFormat: post.contentFormat,
    announcementSeverity: post.announcementSeverity,
    visibility: post.visibility,
    isPinned: post.isPinned,
    pinPriority: post.pinPriority,
    publicPreviewEnabled: post.publicPreviewEnabled,
    authorEmail: post.author.email ?? "",
    preserveOriginalAuthor: Boolean(post.author.email),
    status: post.status,
    publishedAt: toDateTimeLocal(post.publishedAt)
  };
}

export function AdminPostsPage() {
  const { t } = useTranslation("errors");
  const adminPostsQuery = useAdminPosts();
  const {
    savePostMutation,
    deletePostMutation,
    uploadMediaMutation,
    removeMediaMutation,
    reorderMediaMutation
  } = useAdminPostMutations();

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [postTypeFilter, setPostTypeFilter] = useState<PostType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PostStatus | "all">("all");
  const [formValues, setFormValues] = useState<PostFormValues>(EMPTY_FORM);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const posts = useMemo(() => adminPostsQuery.data ?? [], [adminPostsQuery.data]);
  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        const typeMatches = postTypeFilter === "all" || post.postType === postTypeFilter;
        const statusMatches = statusFilter === "all" || post.status === statusFilter;
        return typeMatches && statusMatches;
      }),
    [postTypeFilter, posts, statusFilter]
  );

  const selectedPost = useMemo(() => posts.find((post) => post.id === selectedPostId) ?? null, [posts, selectedPostId]);
  const previewPost = buildPreviewPost(formValues, selectedPost?.media ?? []);

  useEffect(() => {
    if (selectedPost) {
      setFormValues(toFormValues(selectedPost));
      setErrorMessage(null);
      return;
    }

    setFormValues(EMPTY_FORM);
    setErrorMessage(null);
  }, [selectedPost]);

  const handleSave = async () => {
    setErrorMessage(null);

    try {
      const savedPost = await savePostMutation.mutateAsync(formValues);
      setSelectedPostId(savedPost.id);
      setFormValues(toFormValues(savedPost));
      toast.success(formValues.id ? t("postUpdated") : t("postCreated"));
    } catch (error) {
      const message = error instanceof Error ? error.message : t("somethingWentWrong");
      setErrorMessage(message);
      toast.error(message);
    }
  };

  const handleDelete = async () => {
    if (!formValues.id) {
      return;
    }

    try {
      await deletePostMutation.mutateAsync(formValues.id);
      setSelectedPostId(null);
      setFormValues(EMPTY_FORM);
      toast.success(t("postDeleted"));
    } catch (error) {
      const message = error instanceof Error ? error.message : t("somethingWentWrong");
      setErrorMessage(message);
      toast.error(message);
    }
  };

  return (
    <PageContainer className="space-y-6">
      <AdminEditorWorkspace
        title="Admin Posts"
        description="Create and curate the Home feed, pinned announcements, and photo updates in a unified authoring workspace."
        actions={
          <Button
            onClick={() => {
              setSelectedPostId(null);
              setFormValues(EMPTY_FORM);
            }}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            New Post
          </Button>
        }
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/tracker">Tracker</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/content">Legacy Content</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/qna">Q&amp;A Moderation</Link>
            </Button>
          </div>
        }
        leftPanel={
          <div className="space-y-4 p-4">
            <section className="rounded-[1.35rem] border border-border/70 bg-card/72 p-4">
              <p className="typography-label text-muted-foreground/80">Post library</p>
              <h3 className="mt-2 text-lg font-semibold text-foreground">Browse authored feed items</h3>
              <p className="mt-1 text-sm text-muted-foreground">Filter by type and publication state before opening an editor canvas.</p>
              <div className="mt-4 grid gap-3">
                <label className="grid gap-2 text-sm">
                  <span className="font-medium text-foreground">Filter by type</span>
                  <select
                    className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
                    value={postTypeFilter}
                    onChange={(event) => setPostTypeFilter(event.target.value as PostType | "all")}
                  >
                    <option value="all">All types</option>
                    <option value="announcement">Announcement</option>
                    <option value="normal">Normal</option>
                    <option value="photo">Photo</option>
                    <option value="system">System</option>
                  </select>
                </label>

                <label className="grid gap-2 text-sm">
                  <span className="font-medium text-foreground">Filter by status</span>
                  <select
                    className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as PostStatus | "all")}
                  >
                    <option value="all">All statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              </div>
            </section>

            <section className="space-y-3 rounded-[1.35rem] border border-border/70 bg-card/72 p-4">
              {adminPostsQuery.isLoading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-24 rounded-2xl border border-border/70 bg-background/65" />
                ))}

              {!adminPostsQuery.isLoading &&
                filteredPosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    className={`w-full rounded-[1.15rem] border p-4 text-left transition-colors ${
                      post.id === selectedPostId
                        ? "border-primary/30 bg-primary/[0.08]"
                        : "border-border/70 bg-background/78 hover:bg-background/90"
                    }`}
                    onClick={() => setSelectedPostId(post.id)}
                  >
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{post.postType}</p>
                    <p className="mt-2 font-semibold text-foreground">{post.title || post.content.slice(0, 40)}</p>
                    <p className="mt-2 text-sm text-muted-foreground/80">
                      {post.status} · {post.isPinned ? `Pin ${post.pinPriority}` : "Not pinned"}
                    </p>
                  </button>
                ))}

              {!adminPostsQuery.isLoading && filteredPosts.length === 0 && (
                <p className="text-sm text-muted-foreground">No posts match the current filters.</p>
              )}
            </section>
          </div>
        }
        centerPanel={
          <AdminPostForm
            value={formValues}
            onChange={setFormValues}
            onSubmit={handleSave}
            onDelete={handleDelete}
            canDelete={!!formValues.id}
            isSaving={savePostMutation.isPending}
            isDeleting={deletePostMutation.isPending}
            errorMessage={errorMessage}
          />
        }
        rightPanel={
          <div className="space-y-4 p-4">
            <section className="rounded-[1.35rem] border border-border/70 bg-card/72 p-4">
              <p className="typography-label text-muted-foreground/80">Live preview</p>
              <div className="mt-4">
                <PostCard post={previewPost} interactive={false} />
              </div>
            </section>

            <AdminPostMediaManager
              postId={selectedPost?.id}
              media={selectedPost?.media ?? []}
              onUpload={async (files) => {
                if (!selectedPost?.id) {
                  return;
                }

                try {
                  await uploadMediaMutation.mutateAsync({ postId: selectedPost.id, files });
                  toast.success(t("mediaUploaded"));
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : t("unableToUploadMedia"));
                }
              }}
              onRemove={async (mediaId, mediaUrl) => {
                try {
                  await removeMediaMutation.mutateAsync({ mediaId, mediaUrl });
                  toast.success(t("mediaRemoved"));
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : t("unableToRemoveMedia"));
                }
              }}
              onSortChange={async (mediaId, sortOrder) => {
                try {
                  await reorderMediaMutation.mutateAsync({ mediaId, sortOrder });
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : t("unableToReorderMedia"));
                }
              }}
              isUploading={uploadMediaMutation.isPending}
              isMutating={removeMediaMutation.isPending || reorderMediaMutation.isPending}
            />
          </div>
        }
      />
    </PageContainer>
  );
}
